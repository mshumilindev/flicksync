import { useMutation, useQuery } from '@tanstack/react-query'

import { queryClient } from '@/lib/query/queryClient'
import { useProfileStore } from '@/lib/store/profileStore'
import {
  fetchAllNotifications,
  fetchFriendLibrary,
  fetchFriends,
  fetchIncomingFriendRequests,
  fetchRecentNotifications,
  fetchUserProfile,
  markNotificationRead,
  recommendToFriend,
  respondToFriendRequest,
  searchUsers,
  sendFriendRequest,
  updateUserPreferences,
  updateUserProfile,
} from '@/features/social/api'
import type { MediaDetails } from '@/features/discover/types'
import type { FriendConnection, FriendRequest, UserProfile } from '@/features/social/types'

const invalidateSocialQueries = async (uid: string) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ['social', 'profile', uid] }),
    queryClient.invalidateQueries({ queryKey: ['social', 'friends', uid] }),
    queryClient.invalidateQueries({ queryKey: ['social', 'friendRequests', uid] }),
    queryClient.invalidateQueries({ queryKey: ['social', 'notifications', uid] }),
  ])
}

const getStoredProfile = (uid: string | null) => {
  const state = useProfileStore.getState()
  if (!uid || state.uid !== uid) {
    return undefined
  }

  return state.profile
}

const syncProfileStore = (uid: string, profile: UserProfile | null) => {
  useProfileStore.getState().setProfile(uid, profile)
}

export const useUserProfileQuery = (uid: string | null) =>
  useQuery({
    queryKey: ['social', 'profile', uid],
    queryFn: async () => {
      const profile = await fetchUserProfile(uid!)
      syncProfileStore(uid!, profile)
      return profile
    },
    enabled: Boolean(uid),
    initialData: () => getStoredProfile(uid),
    placeholderData: (previous) => previous ?? getStoredProfile(uid),
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 60,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

export const useUserSearchQuery = (queryValue: string, currentUid: string | null) =>
  useQuery({
    queryKey: ['social', 'userSearch', currentUid, queryValue],
    queryFn: () => searchUsers(queryValue, currentUid!),
    enabled: Boolean(currentUid) && queryValue.trim().length >= 2,
  })

export const useFriendsQuery = (uid: string | null) =>
  useQuery({
    queryKey: ['social', 'friends', uid],
    queryFn: () => fetchFriends(uid!),
    enabled: Boolean(uid),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: 1000 * 60,
    refetchIntervalInBackground: false,
  })

export const useFriendLibraryQuery = (uid: string | null) =>
  useQuery({
    queryKey: ['social', 'friendLibrary', uid],
    queryFn: () => fetchFriendLibrary(uid!),
    enabled: Boolean(uid),
  })

export const useIncomingFriendRequestsQuery = (uid: string | null) =>
  useQuery({
    queryKey: ['social', 'friendRequests', uid],
    queryFn: () => fetchIncomingFriendRequests(uid!),
    enabled: Boolean(uid),
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 15,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: 1000 * 30,
    refetchIntervalInBackground: false,
  })

export const useRecentNotificationsQuery = (uid: string | null) =>
  useQuery({
    queryKey: ['social', 'notifications', uid, 'recent'],
    queryFn: () => fetchRecentNotifications(uid!),
    enabled: Boolean(uid),
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 15,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: 1000 * 30,
    refetchIntervalInBackground: false,
  })

export const useAllNotificationsQuery = (uid: string | null) =>
  useQuery({
    queryKey: ['social', 'notifications', uid, 'all'],
    queryFn: () => fetchAllNotifications(uid!),
    enabled: Boolean(uid),
    staleTime: 1000 * 60,
    gcTime: 1000 * 60 * 15,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: 1000 * 60,
    refetchIntervalInBackground: false,
  })

export const useUpdateProfileMutation = (uid: string | null) =>
  useMutation({
    mutationFn: (values: { displayName: string; photoFile?: File | null; currentPhotoPath?: string | null }) =>
      updateUserProfile(uid!, values),
    onSuccess: async () => {
      await invalidateSocialQueries(uid!)
    },
  })

export const useUpdateUserPreferencesMutation = (uid: string | null) =>
  useMutation({
    mutationFn: (values: { preferredLanguage?: string | null; soundtrackMuted?: boolean }) =>
      updateUserPreferences(uid!, values),
    onSuccess: async () => {
      await invalidateSocialQueries(uid!)
      const nextProfile = queryClient.getQueryData<UserProfile | null>(['social', 'profile', uid]) ?? null
      syncProfileStore(uid!, nextProfile)
    },
  })

export const useSendFriendRequestMutation = (currentUser: {
  uid: string
  displayName: string | null
  photoURL: string | null
} | null) =>
  useMutation({
    mutationFn: (target: UserProfile) => sendFriendRequest(currentUser!, target),
    onSuccess: async () => {
      await invalidateSocialQueries(currentUser!.uid)
    },
  })

export const useRespondToFriendRequestMutation = (uid: string | null) =>
  useMutation({
    mutationFn: ({ request, accept }: { request: FriendRequest; accept: boolean }) =>
      respondToFriendRequest(uid!, request, accept),
    onSuccess: async () => {
      await invalidateSocialQueries(uid!)
    },
  })

export const useRecommendToFriendMutation = (currentUser: {
  uid: string
  displayName: string | null
  photoURL: string | null
} | null) =>
  useMutation({
    mutationFn: ({ friend, media }: { friend: FriendConnection; media: MediaDetails }) =>
      recommendToFriend(currentUser!, friend, media),
    onSuccess: async () => {
      await invalidateSocialQueries(currentUser!.uid)
    },
  })

export const useMarkNotificationReadMutation = (uid: string | null) =>
  useMutation({
    mutationFn: (notificationId: string) => markNotificationRead(uid!, notificationId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['social', 'notifications', uid] })
    },
  })
