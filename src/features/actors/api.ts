import { collection, doc, getDoc, getDocs, serverTimestamp, setDoc, deleteDoc } from 'firebase/firestore'

import type { ActorDetails } from '@/features/discover/types'
import type { FavouriteActorRecord } from '@/features/actors/types'
import { db } from '@/lib/firebase/firebase'

const actorDocRef = (uid: string, sourceId: string) =>
  doc(db, 'profiles', uid, 'favouriteActors', sourceId)

const profileDocRef = (uid: string) => doc(db, 'profiles', uid)

export const fetchFavouriteActors = async (uid: string) => {
  try {
    const snapshot = await getDocs(collection(db, 'profiles', uid, 'favouriteActors'))
    return snapshot.docs
      .map((item) => item.data() as FavouriteActorRecord)
      .sort((left, right) => left.name.localeCompare(right.name))
  } catch (error) {
    console.error('Failed to fetch favourite actors from Firebase', error)
    throw error
  }
}

export const fetchFavouriteActorRecord = async (uid: string, sourceId: string) => {
  try {
    const snapshot = await getDoc(actorDocRef(uid, sourceId))
    if (!snapshot.exists()) {
      return null
    }

    return snapshot.data() as FavouriteActorRecord
  } catch (error) {
    console.error('Failed to fetch favourite actor record from Firebase', error)
    throw error
  }
}

export const toggleFavouriteActor = async (uid: string, actor: ActorDetails) => {
  const ref = actorDocRef(uid, actor.id)
  const localRecord: FavouriteActorRecord = {
    id: actor.id,
    sourceId: actor.id,
    name: actor.name,
    imageUrl: actor.imageUrl,
    knownForDepartment: actor.knownForDepartment,
  }

  try {
    await setDoc(
      profileDocRef(uid),
      {
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    )
    const snapshot = await getDoc(ref)

    if (snapshot.exists()) {
      await deleteDoc(ref)
      return false
    }

    await setDoc(
      ref,
      {
        ...localRecord,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      } satisfies FavouriteActorRecord,
      { merge: true },
    )

    return true
  } catch (error) {
    console.error('Failed to sync favourite actor to Firebase', error)
    throw error
  }
}
