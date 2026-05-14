import type { HomeMediaItem } from '@/features/discover/types'

export type UserProfile = {
  uid: string
  displayName: string
  searchableName: string
  email: string | null
  photoURL: string | null
  photoPath?: string | null
  preferredLanguage?: string | null
  soundtrackMuted?: boolean | null
}

export type FriendRequestStatus = 'pending' | 'accepted' | 'declined' | 'cancelled'

export type FriendRequest = {
  id: string
  fromUid: string
  toUid: string
  fromDisplayName: string
  fromPhotoURL: string | null
  toDisplayName: string
  toPhotoURL: string | null
  status: FriendRequestStatus
}

export type FriendConnection = {
  uid: string
  displayName: string
  photoURL: string | null
}

export type AppNotificationType =
  | 'friend_request'
  | 'friend_accept'
  | 'recommendation'
  | 'release'

export type AppNotification = {
  id: string
  type: AppNotificationType
  title: string
  body: string
  createdAt?: unknown
  readAt?: unknown
  actorUid?: string | null
  actorName?: string | null
  actorPhotoURL?: string | null
  targetUid?: string | null
  href?: string | null
  media?: HomeMediaItem | null
  payload?: Record<string, string | number | boolean | null> | null
}
