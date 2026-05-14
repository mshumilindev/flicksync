import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAt,
  endAt,
  updateDoc,
  where,
} from 'firebase/firestore'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'

import { fetchMediaShellDetails } from '@/features/discover/api'
import type { CatalogProvider, HomeMediaItem, MediaDetails, MediaType } from '@/features/discover/types'
import type { UserMediaRecord } from '@/features/library/types'
import { db, storage } from '@/lib/firebase/firebase'
import type {
  AppNotification,
  FriendConnection,
  FriendRequest,
  UserProfile,
} from '@/features/social/types'

const profileRef = (uid: string) => doc(db, 'profiles', uid)
const notificationsRef = (uid: string) => collection(db, 'profiles', uid, 'notifications')
const friendsRef = (uid: string) => collection(db, 'profiles', uid, 'friends')

const sanitizeFileName = (value: string) => value.replace(/[^a-zA-Z0-9._-]/g, '_')

const hydrateHomeMediaItem = async <TItem extends {
  provider: CatalogProvider
  mediaType: MediaType
  sourceId: string
}>(
  item: TItem,
): Promise<TItem> => {
  try {
    const media = await fetchMediaShellDetails(item.provider, item.mediaType, item.sourceId)

    return {
      ...item,
      title: media.title,
      year: media.year,
      releaseDate: media.releaseDate,
      released: media.released,
      runtimeMinutes: media.runtimeMinutes,
      rating: media.rating,
      ratingScale: media.ratingScale,
      ratingSource: media.ratingSource,
      secondaryRatings: media.secondaryRatings,
      imageUrl: media.imageUrl,
      description: media.description,
      platforms: media.platforms,
    } as TItem
  } catch {
    return item
  }
}

export const fetchUserProfile = async (uid: string) => {
  const snapshot = await getDoc(profileRef(uid))

  if (!snapshot.exists()) {
    return null
  }

  return snapshot.data() as UserProfile
}

export const updateUserProfile = async (
  uid: string,
  values: {
    displayName: string
    photoFile?: File | null
    currentPhotoPath?: string | null
  },
) => {
  let photoURL: string | null | undefined
  let photoPath: string | null | undefined

  if (values.photoFile) {
    const safeName = sanitizeFileName(values.photoFile.name)
    const storageRef = ref(storage, `avatars/${uid}/${Date.now()}-${safeName}`)
    await uploadBytes(storageRef, values.photoFile)
    photoURL = await getDownloadURL(storageRef)
    photoPath = storageRef.fullPath
  }

  await setDoc(
    profileRef(uid),
    {
      displayName: values.displayName.trim(),
      searchableName: values.displayName.trim().toLowerCase(),
      ...(photoURL !== undefined ? { photoURL } : {}),
      ...(photoPath !== undefined ? { photoPath } : {}),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export const updateUserPreferences = async (
  uid: string,
  values: {
    preferredLanguage?: string | null
    soundtrackMuted?: boolean
  },
) => {
  await setDoc(
    profileRef(uid),
    {
      ...(values.preferredLanguage !== undefined
        ? { preferredLanguage: values.preferredLanguage }
        : {}),
      ...(values.soundtrackMuted !== undefined
        ? { soundtrackMuted: values.soundtrackMuted }
        : {}),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export const searchUsers = async (queryValue: string, currentUid: string) => {
  const trimmed = queryValue.trim().toLowerCase()

  if (trimmed.length < 2) {
    return [] as UserProfile[]
  }

  const profilesCollection = collection(db, 'profiles')
  const [nameSnapshot, emailSnapshot] = await Promise.all([
    getDocs(
      query(
        profilesCollection,
        orderBy('searchableName'),
        startAt(trimmed),
        endAt(`${trimmed}\uf8ff`),
        limit(10),
      ),
    ),
    getDocs(
      query(
        profilesCollection,
        orderBy('email'),
        startAt(trimmed),
        endAt(`${trimmed}\uf8ff`),
        limit(10),
      ),
    ),
  ])

  const merged = new Map<string, UserProfile>()

  ;[...nameSnapshot.docs, ...emailSnapshot.docs].forEach((item) => {
    const profile = item.data() as UserProfile

    if (profile.uid === currentUid) {
      return
    }

    merged.set(profile.uid, profile)
  })

  return [...merged.values()]
}

export const fetchFriends = async (uid: string) => {
  const snapshot = await getDocs(query(friendsRef(uid), orderBy('displayName'), limit(100)))
  return snapshot.docs.map((item) => item.data() as FriendConnection)
}

export const fetchFriendLibrary = async (uid: string) => {
  const snapshot = await getDocs(collection(db, 'profiles', uid, 'library'))
  const records = snapshot.docs.map((item) => item.data() as UserMediaRecord)

  return Promise.all(
    records.map(async (record) => {
      if (!record.provider || !record.mediaType || !record.sourceId) {
        return record
      }

      const media = await hydrateHomeMediaItem(record)

      return {
        ...record,
        title: media.title,
        releaseDate: media.releaseDate,
        released: media.released,
        runtimeMinutes: media.runtimeMinutes,
        imageUrl: media.imageUrl,
        description: media.description,
        platforms: media.platforms,
      }
    }),
  )
}

export const fetchRecentNotifications = async (uid: string) => {
  const snapshot = await getDocs(query(notificationsRef(uid), orderBy('createdAt', 'desc'), limit(10)))
  const notifications = snapshot.docs.map((item) => ({ id: item.id, ...(item.data() as Omit<AppNotification, 'id'>) }))

  return Promise.all(
    notifications.map(async (notification) => {
      if (!notification.media) {
        return notification
      }

      return {
        ...notification,
        media: await hydrateHomeMediaItem(notification.media),
      }
    }),
  )
}

export const fetchAllNotifications = async (uid: string) => {
  const snapshot = await getDocs(query(notificationsRef(uid), orderBy('createdAt', 'desc'), limit(100)))
  const notifications = snapshot.docs.map((item) => ({ id: item.id, ...(item.data() as Omit<AppNotification, 'id'>) }))

  return Promise.all(
    notifications.map(async (notification) => {
      if (!notification.media) {
        return notification
      }

      return {
        ...notification,
        media: await hydrateHomeMediaItem(notification.media),
      }
    }),
  )
}

export const markNotificationRead = async (uid: string, notificationId: string) => {
  await updateDoc(doc(db, 'profiles', uid, 'notifications', notificationId), {
    readAt: serverTimestamp(),
  })
}

const createNotification = async (
  uid: string,
  notification: Omit<AppNotification, 'id'>,
) => {
  await addDoc(notificationsRef(uid), {
    ...notification,
    createdAt: serverTimestamp(),
  })
}

export const sendFriendRequest = async (
  currentUser: {
    uid: string
    displayName: string | null
    photoURL: string | null
  },
  target: UserProfile,
) => {
  const existingIncoming = await getDocs(
    query(
      collection(db, 'friendRequests'),
      where('fromUid', '==', currentUser.uid),
      where('toUid', '==', target.uid),
      where('status', '==', 'pending'),
      limit(1),
    ),
  )

  if (!existingIncoming.empty) {
    return
  }

  const requestRef = await addDoc(collection(db, 'friendRequests'), {
    fromUid: currentUser.uid,
    toUid: target.uid,
    fromDisplayName: currentUser.displayName ?? 'Unknown user',
    fromPhotoURL: currentUser.photoURL ?? null,
    toDisplayName: target.displayName,
    toPhotoURL: target.photoURL,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  await createNotification(target.uid, {
    type: 'friend_request',
    title: 'New friend request',
    body: `${currentUser.displayName ?? 'Someone'} wants to add you as a friend.`,
    actorUid: currentUser.uid,
    actorName: currentUser.displayName ?? 'Unknown user',
    actorPhotoURL: currentUser.photoURL ?? null,
    targetUid: target.uid,
    href: '/friends-picks',
    payload: {
      fromUid: currentUser.uid,
      requestId: requestRef.id,
    },
  })
}

export const fetchIncomingFriendRequests = async (uid: string) => {
  const snapshot = await getDocs(
    query(
      collection(db, 'friendRequests'),
      where('toUid', '==', uid),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'desc'),
      limit(25),
    ),
  )

  return snapshot.docs.map((item) => ({ id: item.id, ...(item.data() as Omit<FriendRequest, 'id'>) }))
}

export const respondToFriendRequest = async (
  currentUid: string,
  request: FriendRequest,
  accept: boolean,
) => {
  const requestDoc = doc(db, 'friendRequests', request.id)
  const nextStatus = accept ? 'accepted' : 'declined'

  await updateDoc(requestDoc, {
    status: nextStatus,
    updatedAt: serverTimestamp(),
  })

  if (!accept) {
    return
  }

  await Promise.all([
    setDoc(
      doc(db, 'profiles', currentUid, 'friends', request.fromUid),
      {
        uid: request.fromUid,
        displayName: request.fromDisplayName,
        photoURL: request.fromPhotoURL,
        createdAt: serverTimestamp(),
      },
      { merge: true },
    ),
    setDoc(
      doc(db, 'profiles', request.fromUid, 'friends', currentUid),
      {
        uid: currentUid,
        displayName: request.toDisplayName,
        photoURL: request.toPhotoURL,
        createdAt: serverTimestamp(),
      },
      { merge: true },
    ),
  ])

  await createNotification(request.fromUid, {
    type: 'friend_accept',
    title: 'Friend request accepted',
    body: `${request.toDisplayName} accepted your friend request.`,
    actorUid: currentUid,
    actorName: request.toDisplayName,
    actorPhotoURL: request.toPhotoURL,
    targetUid: request.fromUid,
    href: `/friends/${currentUid}`,
    payload: {
      friendUid: currentUid,
    },
  })
}

export const recommendToFriend = async (
  currentUser: {
    uid: string
    displayName: string | null
    photoURL: string | null
  },
  friend: FriendConnection,
  media: MediaDetails,
) => {
  const mediaItem: HomeMediaItem = {
    id: `${media.provider}-${media.mediaType}-${media.sourceId}`,
    sourceId: media.sourceId,
    provider: media.provider,
    mediaType: media.mediaType,
    title: media.title,
    popularity: null,
    year: media.year,
    releaseDate: media.releaseDate,
    released: media.released,
    runtimeMinutes: media.runtimeMinutes,
    rating: media.rating,
    ratingScale: media.ratingScale,
    ratingSource: media.ratingSource,
    imageUrl: media.imageUrl,
    description: media.description,
    platforms: media.platforms,
  }

  await createNotification(friend.uid, {
    type: 'recommendation',
    title: 'New recommendation',
    body: `${currentUser.displayName ?? 'A friend'} recommended ${media.title}.`,
    actorUid: currentUser.uid,
    actorName: currentUser.displayName ?? 'Unknown user',
    actorPhotoURL: currentUser.photoURL ?? null,
    targetUid: friend.uid,
    href: `/title/${media.provider}/${media.mediaType}/${media.sourceId}`,
    media: mediaItem,
    payload: {
      sourceId: media.sourceId,
      mediaType: media.mediaType,
      provider: media.provider,
    },
  })
}
