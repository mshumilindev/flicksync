import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

import { fetchFavouriteActorRecord, fetchFavouriteActors, toggleFavouriteActor } from '@/features/actors/api'
import type { FavouriteActorRecord } from '@/features/actors/types'
import type { ActorDetails } from '@/features/discover/types'
import { queryClient } from '@/lib/query/queryClient'
import { useActorsStore } from '@/lib/store/actorsStore'
import { useToastStore } from '@/lib/store/toastStore'

const getStoredFavouriteActors = (uid: string | null) => {
  const state = useActorsStore.getState()
  if (!uid || state.uid !== uid) {
    return undefined
  }

  return state.favourites
}

const syncFavouriteActorsStore = (uid: string, favourites: FavouriteActorRecord[]) => {
  useActorsStore.getState().setFavourites(uid, favourites)
}

export const useFavouriteActorsQuery = (uid: string | null) =>
  useQuery({
    queryKey: ['actors', uid, 'favourites'],
    queryFn: async () => {
      const favourites = await fetchFavouriteActors(uid!)
      syncFavouriteActorsStore(uid!, favourites)
      return favourites
    },
    enabled: Boolean(uid),
    initialData: () => getStoredFavouriteActors(uid),
    placeholderData: (previous) => previous ?? getStoredFavouriteActors(uid),
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 60,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

export const useFavouriteActorRecordQuery = (uid: string | null, sourceId: string) =>
  useQuery({
    queryKey: ['actors', uid, 'favourites', sourceId],
    queryFn: () => fetchFavouriteActorRecord(uid!, sourceId),
    enabled: Boolean(uid),
    initialData: () => getStoredFavouriteActors(uid)?.find((actor) => actor.sourceId === sourceId) ?? null,
    placeholderData: (previous) =>
      previous ?? getStoredFavouriteActors(uid)?.find((actor) => actor.sourceId === sourceId) ?? null,
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 60,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

export const useToggleFavouriteActorMutation = (uid: string | null) => {
  const { t } = useTranslation()
  const pushToast = useToastStore((state) => state.push)

  return useMutation({
    mutationFn: async (actor: ActorDetails) => toggleFavouriteActor(uid!, actor),
    onMutate: async (actor) => {
      if (!uid) {
        return { previousList: [], previousRecord: null }
      }

      await queryClient.cancelQueries({ queryKey: ['actors', uid, 'favourites'] })
      await queryClient.cancelQueries({ queryKey: ['actors', uid, 'favourites', actor.id] })

      const previousList =
        queryClient.getQueryData<FavouriteActorRecord[]>(['actors', uid, 'favourites']) ?? []
      const previousRecord =
        queryClient.getQueryData<FavouriteActorRecord | null>(['actors', uid, 'favourites', actor.id]) ??
        null

      return { previousList, previousRecord }
    },
    onError: (_error, actor, context) => {
      if (!uid || !context) {
        return
      }

      queryClient.setQueryData(['actors', uid, 'favourites'], context.previousList)
      queryClient.setQueryData(['actors', uid, 'favourites', actor.id], context.previousRecord)
      syncFavouriteActorsStore(uid, context.previousList)
      pushToast({
        tone: 'error',
        title: actor.name,
        message: t('toast.error.generic'),
        icon: 'error',
      })
    },
    onSuccess: async (_result, actor, context) => {
      if (!uid) {
        return
      }

      await queryClient.invalidateQueries({ queryKey: ['actors', uid, 'favourites'] })
      await queryClient.invalidateQueries({ queryKey: ['actors', uid, 'favourites', actor.id] })
      const nextFavourites = queryClient.getQueryData<FavouriteActorRecord[]>(['actors', uid, 'favourites']) ?? []
      syncFavouriteActorsStore(uid, nextFavourites)

      pushToast({
        tone: 'success',
        title: actor.name,
        message: context?.previousRecord
          ? t('toast.success.actorUnfollowed')
          : t('toast.success.actorFollowed'),
        icon: 'actor',
      })
    },
    onSettled: async (_result, _error, actor) => {
      if (!uid) {
        return
      }

      await queryClient.invalidateQueries({ queryKey: ['actors', uid, 'favourites'] })
      await queryClient.invalidateQueries({ queryKey: ['actors', uid, 'favourites', actor.id] })
      const nextFavourites = queryClient.getQueryData<FavouriteActorRecord[]>(['actors', uid, 'favourites']) ?? []
      syncFavouriteActorsStore(uid, nextFavourites)
    },
  })
}
