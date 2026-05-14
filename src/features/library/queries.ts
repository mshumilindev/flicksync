import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

import type { EpisodeDetails, MediaDetails, SeasonDetails, SeasonSummary } from '@/features/discover/types'
import {
  getDiscoveryLanguageKey,
  useDiscoveryLanguage,
} from '@/features/discover/queries'
import {
  buildLibrarySummary,
  decrementConsumed,
  decrementEpisodeReplay,
  decrementSeasonReplay,
  fetchUserLibrary,
  fetchUserMediaRecord,
  incrementEpisodeReplay,
  incrementReplay,
  incrementSeasonReplay,
  toggleConsumed,
  toggleAbandoned,
  toggleEpisodeWatched,
  toggleFavourite,
  toggleSeasonWatched,
  toggleWishlist,
} from '@/features/library/api'
import type { UserEpisodeProgress, UserMediaRecord, UserSeasonProgress } from '@/features/library/types'
import { queryClient } from '@/lib/query/queryClient'
import { useLibraryActionStore } from '@/lib/store/libraryActionStore'
import { useLibraryStore } from '@/lib/store/libraryStore'
import type { AppToastIcon } from '@/lib/store/toastStore'
import { useToastStore } from '@/lib/store/toastStore'

const todayIsoDate = () => new Date().toISOString().slice(0, 10)
const isReleasedByDate = (value: string | null | undefined, today = todayIsoDate()) =>
  !value || value <= today

const getLibraryListQueryKey = (uid: string | null) => ['library', uid, getDiscoveryLanguageKey()] as const
const getLibraryRecordQueryKey = (
  uid: string | null,
  provider: string,
  mediaType: string,
  sourceId: string,
) => ['library', uid, getDiscoveryLanguageKey(), provider, mediaType, sourceId] as const

const syncLibraryStore = (uid: string, records: UserMediaRecord[]) => {
  useLibraryStore.getState().setLibrary(uid, records)
}

const syncLibraryStoreFromCache = (uid: string) => {
  const records = queryClient.getQueryData<UserMediaRecord[]>(getLibraryListQueryKey(uid))
  if (records) {
    syncLibraryStore(uid, records)
  }
}

const pushMediaToast = (
  pushToast: ReturnType<typeof useToastStore.getState>['push'],
  media: MediaDetails,
  tone: 'success' | 'error',
  message: string,
  icon?: AppToastIcon,
) => {
  pushToast({
    tone,
    title: media.title,
    message,
    icon,
  })
}

const buildSeasonToastMessage = (
  t: ReturnType<typeof useTranslation>['t'],
  seasonNumber: number,
  watched: boolean,
) => `${t('details.seasonNumber', { value: seasonNumber })}: ${watched ? t('toast.success.seasonWatched') : t('toast.success.seasonUnwatched')}`

const buildEpisodeToastMessage = (
  t: ReturnType<typeof useTranslation>['t'],
  seasonNumber: number,
  episodeNumber: number,
  watched: boolean,
) =>
  `${t('details.seasonNumber', { value: seasonNumber })} · ${t('season.episodeNumber', { value: episodeNumber })}: ${watched ? t('toast.success.episodeWatched') : t('toast.success.episodeUnwatched')}`

const syncLibraryQueriesFromServer = async (uid: string, media: MediaDetails) => {
  const [records, record] = await Promise.all([
    fetchUserLibrary(uid),
    fetchUserMediaRecord(uid, media.provider, media.mediaType, media.sourceId),
  ])

  queryClient.setQueryData(getLibraryListQueryKey(uid), records)
  queryClient.setQueryData(getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId), record)
  syncLibraryStore(uid, records)

  return record
}

const invalidateLibraryQueries = async (uid: string, media?: MediaDetails) => {
  await queryClient.invalidateQueries({ queryKey: getLibraryListQueryKey(uid), refetchType: 'none' })

  if (media) {
    await queryClient.invalidateQueries({
      queryKey: getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId),
      refetchType: 'none',
    })
  }
}

const libraryRecordId = (media: MediaDetails) => `${media.provider}_${media.mediaType}_${media.sourceId}`
const setActionPending = (
  media: MediaDetails,
  action: 'favourite' | 'wishlist' | 'consumed' | 'replay' | 'decrementConsumed' | 'abandoned',
  value: boolean,
) => {
  useLibraryActionStore.getState().setPending(libraryRecordId(media), action, value)
}

const applyMediaRecordPatch = (
  record: UserMediaRecord | null,
  media: MediaDetails,
  patch: Partial<UserMediaRecord>,
): UserMediaRecord => {
  const base: UserMediaRecord =
    record ??
    {
      id: libraryRecordId(media),
      provider: media.provider,
      mediaType: media.mediaType,
      sourceId: media.sourceId,
      title: media.title,
      imageUrl: media.imageUrl,
      releaseDate: media.releaseDate,
      released: media.released,
      runtimeMinutes: media.runtimeMinutes,
      externalRating: media.rating,
      platforms: media.platforms,
      userRating: null,
      isWishlisted: false,
      isFavourite: false,
      abandoned: false,
      consumed: false,
      consumeCount: 0,
      seasons: {},
    }

  return {
    ...base,
    ...patch,
  }
}

const optimisticallyUpdateMediaRecord = (
  uid: string,
  media: MediaDetails,
  patch: Partial<UserMediaRecord>,
) => {
  const detailKey = getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId)
  const listKey = getLibraryListQueryKey(uid)
  const previousRecord = queryClient.getQueryData<UserMediaRecord | null>(detailKey) ?? null
  const previousList = queryClient.getQueryData<UserMediaRecord[]>(listKey) ?? []
  const nextRecord = applyMediaRecordPatch(previousRecord, media, patch)
  const existingIndex = previousList.findIndex((item) => item.id === nextRecord.id)
  const nextList =
    existingIndex >= 0
      ? previousList.map((item, index) => (index === existingIndex ? { ...item, ...nextRecord } : item))
      : [...previousList, nextRecord]

  queryClient.setQueryData(detailKey, nextRecord)
  queryClient.setQueryData(listKey, nextList)
  syncLibraryStore(uid, nextList)

  return { previousRecord, previousList }
}

const rollbackMediaRecord = (
  uid: string,
  media: MediaDetails,
  context?: { previousRecord: UserMediaRecord | null; previousList: UserMediaRecord[] },
) => {
  if (!context) {
    return
  }

  queryClient.setQueryData(
    getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId),
    context.previousRecord,
  )
  queryClient.setQueryData(getLibraryListQueryKey(uid), context.previousList)
  syncLibraryStore(uid, context.previousList)
}

const buildEpisodeProgress = (
  episode: EpisodeDetails,
  watched: boolean,
  watchCount: number,
): UserEpisodeProgress => ({
  episodeNumber: episode.episodeNumber,
  name: episode.name,
  watched,
  watchCount,
  userRating: null,
  runtimeMinutes: episode.runtimeMinutes,
  airDate: episode.airDate,
})

const buildSeasonProgress = (
  season: SeasonDetails,
  watched: boolean,
  watchCount: number,
): UserSeasonProgress => {
  const today = todayIsoDate()
  const releasedEpisodes = season.episodes.filter((episode) => isReleasedByDate(episode.airDate, today))
  const hasReleasedEpisodes = releasedEpisodes.length > 0
  const seasonCanBeWatched = isReleasedByDate(season.airDate, today) || hasReleasedEpisodes

  return {
    seasonNumber: season.seasonNumber,
    name: season.title,
    watched: watched && seasonCanBeWatched,
    watchCount: watched && seasonCanBeWatched ? watchCount : 0,
    userRating: null,
    episodeCount: season.episodeCount,
    runtimeMinutes: season.episodes.reduce((total, episode) => total + (episode.runtimeMinutes ?? 0), 0),
    airDate: season.airDate,
    episodes: Object.fromEntries(
      season.episodes.map((episode) => [
        String(episode.episodeNumber),
        buildEpisodeProgress(
          episode,
          watched && isReleasedByDate(episode.airDate, today),
          watched && isReleasedByDate(episode.airDate, today) ? watchCount : 0,
        ),
      ]),
    ),
  }
}

const buildSeasonProgressFromSummary = (
  season: SeasonSummary,
  watched: boolean,
  watchCount: number,
): UserSeasonProgress => ({
  seasonNumber: season.seasonNumber,
  name: season.name,
  watched: watched && isReleasedByDate(season.airDate),
  watchCount: watched && isReleasedByDate(season.airDate) ? watchCount : 0,
  userRating: null,
  episodeCount: season.episodeCount,
  runtimeMinutes: null,
  airDate: season.airDate,
  episodes: {},
})

const markSeasonProgressConsumedOnlyReleased = (
  season: UserSeasonProgress,
  nextConsumed: boolean,
): UserSeasonProgress => {
  if (!nextConsumed) {
    return {
      ...season,
      watched: false,
      watchCount: 0,
      episodes: Object.fromEntries(
        Object.entries(season.episodes ?? {}).map(([episodeKey, episode]) => [
          episodeKey,
          {
            ...episode,
            watched: false,
            watchCount: 0,
          },
        ]),
      ),
    }
  }

  const releasedEpisodes = Object.values(season.episodes ?? {}).filter((episode) =>
    isReleasedByDate(episode.airDate),
  )
  const hasReleasedEpisodes = releasedEpisodes.length > 0
  const seasonCanBeWatched = isReleasedByDate(season.airDate) || hasReleasedEpisodes

  return {
    ...season,
    watched: seasonCanBeWatched,
    watchCount: seasonCanBeWatched ? Math.max(season.watchCount, 0) + 1 : 0,
    episodes: Object.fromEntries(
      Object.entries(season.episodes ?? {}).map(([episodeKey, episode]) => {
        const released = isReleasedByDate(episode.airDate)

        return [
          episodeKey,
          {
            ...episode,
            watched: released,
            watchCount: released ? Math.max(episode.watchCount, 0) + 1 : 0,
          },
        ]
      }),
    ),
  }
}

const syncSeasonCompletionFromEpisodes = (season: UserSeasonProgress): UserSeasonProgress => {
  const releasedEpisodes = Object.values(season.episodes ?? {}).filter((episode) =>
    isReleasedByDate(episode.airDate),
  )
  const hasReleasedEpisodes = releasedEpisodes.length > 0
  const seasonCanBeWatched = isReleasedByDate(season.airDate) || hasReleasedEpisodes
  const watched =
    seasonCanBeWatched &&
    releasedEpisodes.length > 0 &&
    releasedEpisodes.every((episode) => episode.watched)

  return {
    ...season,
    watched,
    watchCount: watched ? Math.max(season.watchCount, 1) : 0,
  }
}

const synthesizeSeasonProgress = (
  record: UserMediaRecord | null,
  season: SeasonDetails,
): UserSeasonProgress => {
  const existing = record?.seasons?.[String(season.seasonNumber)]
  if (existing) {
    return {
      ...existing,
      name: season.title,
      airDate: season.airDate,
      episodeCount: season.episodeCount,
      runtimeMinutes:
        existing.runtimeMinutes ??
        season.episodes.reduce((total, episode) => total + (episode.runtimeMinutes ?? 0), 0),
      episodes: Object.fromEntries(
        season.episodes.map((episode) => [
          String(episode.episodeNumber),
          existing.episodes?.[String(episode.episodeNumber)] ??
            buildEpisodeProgress(
              episode,
              existing.watched && isReleasedByDate(episode.airDate),
              existing.watched && isReleasedByDate(episode.airDate) ? Math.max(existing.watchCount, 1) : 0,
            ),
        ]),
      ),
    }
  }

  const watched = Boolean(record?.consumed)
  const watchCount = watched ? Math.max(record?.consumeCount ?? 1, 1) : 0

  return buildSeasonProgress(season, watched, watchCount)
}

const deriveSeriesStateFromSeasons = (seasons: Record<string, UserSeasonProgress>) => {
  const today = new Date().toISOString().slice(0, 10)
  const seasonList = Object.values(seasons).filter((season) => {
    if (season.seasonNumber === 0) {
      return false
    }

    if (!season.airDate || season.airDate <= today) {
      return true
    }

    return Object.values(season.episodes ?? {}).some((episode) => !episode.airDate || episode.airDate <= today)
  })
  if (seasonList.length === 0) {
    return {
      consumed: false,
      consumeCount: 0,
    }
  }

  const allWatched = seasonList.every((season) => season.watched)
  if (!allWatched) {
    return {
      consumed: false,
      consumeCount: 0,
    }
  }

  return {
    consumed: true,
    consumeCount: Math.max(1, Math.min(...seasonList.map((season) => Math.max(season.watchCount, 1)))),
  }
}

const hasReleasedEpisodes = (season: SeasonDetails, today = todayIsoDate()) =>
  season.episodes.some((episode) => isReleasedByDate(episode.airDate, today))

const synthesizeRecordSeasons = (
  current: UserMediaRecord | null,
  media: MediaDetails,
): Record<string, UserSeasonProgress> => {
  if (media.mediaType !== 'tv') {
    return current?.seasons ?? {}
  }

  return Object.fromEntries(
    media.seasons.map((season) => [
      String(season.seasonNumber),
      current?.seasons?.[String(season.seasonNumber)] ??
        buildSeasonProgressFromSummary(season, false, 0),
    ]),
  )
}

const buildSeasonReplayIncrementState = (
  currentSeason: UserSeasonProgress,
): UserSeasonProgress => {
  const nextEpisodes = Object.fromEntries(
    Object.entries(currentSeason.episodes).map(([episodeKey, episode]) => [
      episodeKey,
      {
        ...episode,
        watched: isReleasedByDate(episode.airDate),
        watchCount: isReleasedByDate(episode.airDate) ? episode.watchCount + 1 : 0,
      },
    ]),
  )

  return {
    ...syncSeasonCompletionFromEpisodes({
      ...currentSeason,
      watchCount: currentSeason.watchCount + 1,
      episodes: nextEpisodes,
    }),
    episodes: nextEpisodes,
  }
}

const buildSeasonReplayDecrementState = (
  currentSeason: UserSeasonProgress,
): UserSeasonProgress => {
  const nextWatchCount = Math.max(0, currentSeason.watchCount - 1)
  const nextEpisodes = Object.fromEntries(
    Object.entries(currentSeason.episodes).map(([episodeKey, episode]) => {
      const nextEpisodeWatchCount = Math.max(0, episode.watchCount - 1)

      return [
        episodeKey,
        {
          ...episode,
          watched: nextEpisodeWatchCount > 0,
          watchCount: nextEpisodeWatchCount,
        },
      ]
    }),
  )

  return {
    ...currentSeason,
    watched: nextWatchCount > 0,
    watchCount: nextWatchCount,
    episodes: nextEpisodes,
  }
}

export const useUserLibraryQuery = (uid: string | null) =>
  useQuery({
    queryKey: ['library', uid, useDiscoveryLanguage()],
    queryFn: async () => {
      const records = await fetchUserLibrary(uid!)
      syncLibraryStore(uid!, records)
      return records
    },
    enabled: Boolean(uid),
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 60,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

export const useUserMediaRecordQuery = (
  uid: string | null,
  provider: string,
  mediaType: string,
  sourceId: string,
) =>
  useQuery({
    queryKey: ['library', uid, useDiscoveryLanguage(), provider, mediaType, sourceId],
    queryFn: async () => {
      const record = await fetchUserMediaRecord(uid!, provider, mediaType, sourceId)
      if (record) {
        useLibraryStore.getState().upsertRecord(uid!, record)
      }
      return record
    },
    enabled: Boolean(uid),
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 60,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

export const useLibrarySummaryQuery = (uid: string | null) => {
  const libraryQuery = useUserLibraryQuery(uid)

  return {
    ...libraryQuery,
    data: libraryQuery.data ? buildLibrarySummary(libraryQuery.data) : undefined,
  }
}

export const useToggleWishlistMutation = (uid: string | null) => {
  const { t } = useTranslation()
  const pushToast = useToastStore((state) => state.push)

  return useMutation({
    mutationFn: async (media: MediaDetails) => {
      await toggleWishlist(uid!, media)
    },
    onMutate: async (media) => {
      setActionPending(media, 'wishlist', true)
      await queryClient.cancelQueries({ queryKey: getLibraryListQueryKey(uid) })
      const current =
        queryClient.getQueryData<UserMediaRecord | null>(
          getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId),
        ) ?? null
      const nextWishlisted = !(current?.isWishlisted ?? false)

      return optimisticallyUpdateMediaRecord(uid!, media, {
        isWishlisted: nextWishlisted,
        ...(nextWishlisted
          ? {
              isFavourite: false,
              abandoned: false,
              consumed: false,
              consumeCount: 0,
            }
          : {}),
      })
    },
    onError: (_error, media, context) => {
      rollbackMediaRecord(uid!, media, context)
      pushMediaToast(pushToast, media, 'error', t('toast.error.generic'))
    },
    onSuccess: async (_, media) => {
      const nextRecord = await syncLibraryQueriesFromServer(uid!, media)
      pushMediaToast(
        pushToast,
        media,
        'success',
        nextRecord?.isWishlisted
          ? t('toast.success.wishlistAdded')
          : t('toast.success.wishlistRemoved'),
        'wishlist',
      )
    },
    onSettled: (_data, _error, media) => {
      setActionPending(media, 'wishlist', false)
    },
  })
}

export const useToggleFavouriteMutation = (uid: string | null) => {
  const { t } = useTranslation()
  const pushToast = useToastStore((state) => state.push)

  return useMutation({
    mutationFn: async (media: MediaDetails) => {
      await toggleFavourite(uid!, media)
    },
    onMutate: async (media) => {
      setActionPending(media, 'favourite', true)
      await queryClient.cancelQueries({ queryKey: getLibraryListQueryKey(uid) })
      const current =
        queryClient.getQueryData<UserMediaRecord | null>(
          getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId),
        ) ?? null
      const nextFavourite = !(current?.isFavourite ?? false)

      return optimisticallyUpdateMediaRecord(uid!, media, {
        isFavourite: nextFavourite,
        isWishlisted: nextFavourite ? false : (current?.isWishlisted ?? false),
        abandoned: nextFavourite ? false : (current?.abandoned ?? false),
      })
    },
    onError: (_error, media, context) => {
      rollbackMediaRecord(uid!, media, context)
      pushMediaToast(pushToast, media, 'error', t('toast.error.generic'))
    },
    onSuccess: async (_, media) => {
      const nextRecord = await syncLibraryQueriesFromServer(uid!, media)
      pushMediaToast(
        pushToast,
        media,
        'success',
        nextRecord?.isFavourite
          ? t('toast.success.followingAdded')
          : t('toast.success.followingRemoved'),
        'follow',
      )
    },
    onSettled: (_data, _error, media) => {
      setActionPending(media, 'favourite', false)
    },
  })
}

export const useToggleAbandonedMutation = (uid: string | null) => {
  const { t } = useTranslation()
  const pushToast = useToastStore((state) => state.push)

  return useMutation({
    mutationFn: async (media: MediaDetails) => {
      await toggleAbandoned(uid!, media)
    },
    onMutate: async (media) => {
      setActionPending(media, 'abandoned', true)
      await queryClient.cancelQueries({ queryKey: getLibraryListQueryKey(uid) })
      const current =
        queryClient.getQueryData<UserMediaRecord | null>(
          getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId),
        ) ?? null
      const nextAbandoned = !(current?.abandoned ?? false)

      return optimisticallyUpdateMediaRecord(uid!, media, {
        abandoned: nextAbandoned,
        ...(nextAbandoned
          ? {
              consumed: false,
              consumeCount: 0,
            }
          : {}),
      })
    },
    onError: (_error, media, context) => {
      rollbackMediaRecord(uid!, media, context)
      pushMediaToast(pushToast, media, 'error', t('toast.error.generic'))
    },
    onSuccess: async (_, media) => {
      await invalidateLibraryQueries(uid!, media)
      syncLibraryStoreFromCache(uid!)
      const nextRecord = await syncLibraryQueriesFromServer(uid!, media)
      pushMediaToast(
        pushToast,
        media,
        'success',
        nextRecord?.abandoned
          ? t('toast.success.seriesAbandoned')
          : t('toast.success.seriesRestored'),
        'abandoned',
      )
    },
    onSettled: (_data, _error, media) => {
      setActionPending(media, 'abandoned', false)
    },
  })
}

export const useToggleConsumedMutation = (uid: string | null) => {
  const { t } = useTranslation()
  const pushToast = useToastStore((state) => state.push)

  return useMutation({
    mutationFn: async (media: MediaDetails) => {
      await toggleConsumed(uid!, media)
    },
    onMutate: async (media) => {
      setActionPending(media, 'consumed', true)
      await queryClient.cancelQueries({ queryKey: getLibraryListQueryKey(uid) })
      const current =
        queryClient.getQueryData<UserMediaRecord | null>(
          getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId),
        ) ?? null
      const baseSeasons = synthesizeRecordSeasons(current, media)
      const currentDerivedSeriesState =
        media.mediaType === 'tv'
          ? deriveSeriesStateFromSeasons(baseSeasons)
          : { consumed: current?.consumed ?? false, consumeCount: current?.consumeCount ?? 0 }
      const isCurrentlyConsumed =
        media.mediaType === 'tv'
          ? currentDerivedSeriesState.consumed
          : (current?.consumed ?? false)
      const nextConsumed = !isCurrentlyConsumed
      const nextConsumeCount =
        nextConsumed && !isCurrentlyConsumed ? (current?.consumeCount ?? 0) + 1 : 0
      const nextSeasons =
        media.mediaType === 'tv'
          ? Object.fromEntries(
              Object.entries(baseSeasons).map(([seasonKey, season]) => [
                seasonKey,
                markSeasonProgressConsumedOnlyReleased(season, nextConsumed),
              ]),
            )
          : current?.seasons ?? {}

      return optimisticallyUpdateMediaRecord(uid!, media, {
        consumed: nextConsumed,
        consumeCount: nextConsumeCount,
        seasons: nextSeasons,
      })
    },
    onError: (_error, media, context) => {
      rollbackMediaRecord(uid!, media, context)
      pushMediaToast(pushToast, media, 'error', t('toast.error.generic'))
    },
    onSuccess: async (_, media) => {
      await invalidateLibraryQueries(uid!, media)
      syncLibraryStoreFromCache(uid!)
      const nextRecord = await syncLibraryQueriesFromServer(uid!, media)
      const isConsumed = nextRecord?.consumed ?? false
      pushMediaToast(
        pushToast,
        media,
        'success',
        media.mediaType === 'game'
          ? isConsumed
            ? t('toast.success.markedPlayed')
            : t('toast.success.markedUnplayed')
          : isConsumed
            ? t('toast.success.markedWatched')
            : t('toast.success.markedUnwatched'),
        media.mediaType === 'game' ? 'played' : 'watched',
      )
    },
    onSettled: (_data, _error, media) => {
      setActionPending(media, 'consumed', false)
    },
  })
}

export const useIncrementReplayMutation = (uid: string | null) => {
  const { t } = useTranslation()
  const pushToast = useToastStore((state) => state.push)

  return useMutation({
    mutationFn: async (media: MediaDetails) => {
      await incrementReplay(uid!, media)
    },
    onMutate: async (media) => {
      setActionPending(media, 'replay', true)
      await queryClient.cancelQueries({ queryKey: getLibraryListQueryKey(uid) })
      const current =
        queryClient.getQueryData<UserMediaRecord | null>(
          getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId),
        ) ?? null
      const baseSeasons = synthesizeRecordSeasons(current, media)
      const nextSeasons =
        media.mediaType === 'tv'
          ? Object.fromEntries(
              Object.entries(baseSeasons).map(([seasonKey, season]) => [
                seasonKey,
                markSeasonProgressConsumedOnlyReleased(season, true),
              ]),
            )
          : current?.seasons ?? {}

      return optimisticallyUpdateMediaRecord(uid!, media, {
        consumed: true,
        consumeCount: (current?.consumeCount ?? 0) + 1,
        seasons: nextSeasons,
      })
    },
    onError: (_error, media, context) => {
      rollbackMediaRecord(uid!, media, context)
      pushMediaToast(pushToast, media, 'error', t('toast.error.generic'))
    },
    onSuccess: async (_, media) => {
      await invalidateLibraryQueries(uid!, media)
      syncLibraryStoreFromCache(uid!)
      pushMediaToast(pushToast, media, 'success', t('toast.success.replayAdded'), 'rewatch')
    },
    onSettled: (_data, _error, media) => {
      setActionPending(media, 'replay', false)
    },
  })
}

export const useDecrementConsumedMutation = (uid: string | null) => {
  const { t } = useTranslation()
  const pushToast = useToastStore((state) => state.push)

  return useMutation({
    mutationFn: async (media: MediaDetails) => {
      await decrementConsumed(uid!, media)
    },
    onMutate: async (media) => {
      setActionPending(media, 'decrementConsumed', true)
      await queryClient.cancelQueries({ queryKey: getLibraryListQueryKey(uid) })
      const current =
        queryClient.getQueryData<UserMediaRecord | null>(
          getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId),
        ) ?? null
      const baseSeasons = synthesizeRecordSeasons(current, media)
      const nextCount = Math.max(0, (current?.consumeCount ?? 0) - 1)
      const nextSeasons =
        media.mediaType === 'tv'
          ? Object.fromEntries(
              Object.entries(baseSeasons).map(([seasonKey, season]) => [
                seasonKey,
                nextCount > 0
                  ? season
                  : {
                      ...season,
                      watched: false,
                      watchCount: 0,
                      episodes: Object.fromEntries(
                        Object.entries(season.episodes ?? {}).map(([episodeKey, episode]) => [
                          episodeKey,
                          {
                            ...episode,
                            watched: false,
                            watchCount: 0,
                          },
                        ]),
                      ),
                    },
              ]),
            )
          : current?.seasons ?? {}

      return optimisticallyUpdateMediaRecord(uid!, media, {
        consumed: nextCount > 0,
        consumeCount: nextCount,
        seasons: nextSeasons,
      })
    },
    onError: (_error, media, context) => {
      rollbackMediaRecord(uid!, media, context)
      pushMediaToast(pushToast, media, 'error', t('toast.error.generic'))
    },
    onSuccess: async (_, media) => {
      await invalidateLibraryQueries(uid!, media)
      syncLibraryStoreFromCache(uid!)
      pushMediaToast(pushToast, media, 'success', t('toast.success.replayRemoved'), 'rewatch')
    },
    onSettled: (_data, _error, media) => {
      setActionPending(media, 'decrementConsumed', false)
    },
  })
}

export const useToggleSeasonWatchedMutation = (uid: string | null) => {
  const { t } = useTranslation()
  const pushToast = useToastStore((state) => state.push)

  return useMutation({
    mutationFn: async ({
      media,
      season,
    }: {
      media: MediaDetails
      season: SeasonDetails
    }) => {
      await toggleSeasonWatched(uid!, media, season)
    },
    onMutate: async ({ media, season }) => {
      if (!isReleasedByDate(season.airDate) && !hasReleasedEpisodes(season)) {
        return undefined
      }

      await queryClient.cancelQueries({ queryKey: getLibraryListQueryKey(uid) })
      const current =
        queryClient.getQueryData<UserMediaRecord | null>(
          getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId),
        ) ?? null
      const baseSeasons = synthesizeRecordSeasons(current, media)
      const currentSeason = synthesizeSeasonProgress(current, season)
      if (!isReleasedByDate(currentSeason.airDate) && !Object.values(currentSeason.episodes).some((episode) => isReleasedByDate(episode.airDate))) {
        return undefined
      }
      const nextWatched = !currentSeason.watched
      const nextEpisodes = Object.fromEntries(
        Object.entries(currentSeason.episodes).map(([episodeKey, episode]) => [
          episodeKey,
          {
            ...episode,
            watched: nextWatched && isReleasedByDate(episode.airDate),
            watchCount:
              nextWatched && !episode.watched && isReleasedByDate(episode.airDate)
                ? episode.watchCount + 1
                : 0,
          },
        ]),
      )
      const releasedEpisodes = Object.values(nextEpisodes).filter((episode) => isReleasedByDate(episode.airDate))
      const areAllReleasedEpisodesWatched =
        releasedEpisodes.length > 0 && releasedEpisodes.every((episode) => episode.watched)
      const nextSeasons = {
        ...baseSeasons,
        [String(season.seasonNumber)]: {
          ...currentSeason,
          watched: areAllReleasedEpisodesWatched,
          watchCount:
            areAllReleasedEpisodesWatched && nextWatched && !currentSeason.watched
              ? currentSeason.watchCount + 1
              : 0,
          episodes: nextEpisodes,
        },
      }
      const seriesState = deriveSeriesStateFromSeasons(nextSeasons)

      return optimisticallyUpdateMediaRecord(uid!, media, {
        seasons: nextSeasons,
        consumed: seriesState.consumed,
        consumeCount: seriesState.consumeCount,
      })
    },
    onError: (_error, variables, context) => {
      rollbackMediaRecord(uid!, variables.media, context)
      pushMediaToast(pushToast, variables.media, 'error', t('toast.error.generic'))
    },
    onSuccess: async (_, variables) => {
      await invalidateLibraryQueries(uid!, variables.media)
      syncLibraryStoreFromCache(uid!)
      const nextRecord = await syncLibraryQueriesFromServer(uid!, variables.media)
      const nextSeason = nextRecord?.seasons?.[String(variables.season.seasonNumber)]
      pushMediaToast(
        pushToast,
        variables.media,
        'success',
        buildSeasonToastMessage(
          t,
          variables.season.seasonNumber,
          Boolean(nextSeason?.watched),
        ),
        'watched',
      )
    },
  })
}

export const useIncrementSeasonReplayMutation = (uid: string | null) => {
  const { t } = useTranslation()
  const pushToast = useToastStore((state) => state.push)

  return useMutation({
    mutationFn: async ({
      media,
      season,
    }: {
      media: MediaDetails
      season: SeasonDetails
    }) => {
      await incrementSeasonReplay(uid!, media, season)
    },
    onMutate: async ({ media, season }) => {
      await queryClient.cancelQueries({ queryKey: getLibraryListQueryKey(uid) })
      const current =
        queryClient.getQueryData<UserMediaRecord | null>(
          getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId),
        ) ?? null
      const baseSeasons = synthesizeRecordSeasons(current, media)
      const currentSeason = synthesizeSeasonProgress(current, season)
      const nextSeasons = {
        ...baseSeasons,
        [String(season.seasonNumber)]: buildSeasonReplayIncrementState(currentSeason),
      }

      return optimisticallyUpdateMediaRecord(uid!, media, {
        seasons: nextSeasons,
        ...deriveSeriesStateFromSeasons(nextSeasons),
      })
    },
    onSuccess: async (_, variables) => {
      await invalidateLibraryQueries(uid!, variables.media)
      syncLibraryStoreFromCache(uid!)
      pushMediaToast(pushToast, variables.media, 'success', t('toast.success.seasonReplayAdded'), 'rewatch')
    },
    onError: (_error, variables, context) => {
      rollbackMediaRecord(uid!, variables.media, context)
      pushMediaToast(pushToast, variables.media, 'error', t('toast.error.generic'))
    },
  })
}

export const useDecrementSeasonReplayMutation = (uid: string | null) => {
  const { t } = useTranslation()
  const pushToast = useToastStore((state) => state.push)

  return useMutation({
    mutationFn: async ({
      media,
      season,
    }: {
      media: MediaDetails
      season: SeasonDetails
    }) => {
      await decrementSeasonReplay(uid!, media, season)
    },
    onMutate: async ({ media, season }) => {
      await queryClient.cancelQueries({ queryKey: getLibraryListQueryKey(uid) })
      const current =
        queryClient.getQueryData<UserMediaRecord | null>(
          getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId),
        ) ?? null
      const baseSeasons = synthesizeRecordSeasons(current, media)
      const currentSeason = synthesizeSeasonProgress(current, season)
      const nextSeasons = {
        ...baseSeasons,
        [String(season.seasonNumber)]: buildSeasonReplayDecrementState(currentSeason),
      }

      return optimisticallyUpdateMediaRecord(uid!, media, {
        seasons: nextSeasons,
        ...deriveSeriesStateFromSeasons(nextSeasons),
      })
    },
    onSuccess: async (_, variables) => {
      await invalidateLibraryQueries(uid!, variables.media)
      syncLibraryStoreFromCache(uid!)
      pushMediaToast(pushToast, variables.media, 'success', t('toast.success.seasonReplayRemoved'), 'rewatch')
    },
    onError: (_error, variables, context) => {
      rollbackMediaRecord(uid!, variables.media, context)
      pushMediaToast(pushToast, variables.media, 'error', t('toast.error.generic'))
    },
  })
}

export const useToggleEpisodeWatchedMutation = (uid: string | null) => {
  const { t } = useTranslation()
  const pushToast = useToastStore((state) => state.push)

  return useMutation({
    mutationFn: async ({
      media,
      season,
      episodeNumber,
    }: {
      media: MediaDetails
      season: SeasonDetails
      episodeNumber: number
    }) => {
      await toggleEpisodeWatched(uid!, media, season, episodeNumber)
    },
    onMutate: async ({ media, season, episodeNumber }) => {
      await queryClient.cancelQueries({ queryKey: getLibraryListQueryKey(uid) })
      const current =
        queryClient.getQueryData<UserMediaRecord | null>(
          getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId),
        ) ?? null
      const baseSeasons = synthesizeRecordSeasons(current, media)
      const currentSeason = synthesizeSeasonProgress(current, season)
      const episodeKey = String(episodeNumber)
      const currentEpisode =
        currentSeason.episodes[episodeKey] ??
        buildEpisodeProgress(
          season.episodes.find((episode) => episode.episodeNumber === episodeNumber)!,
          currentSeason.watched,
          currentSeason.watched ? Math.max(currentSeason.watchCount, 1) : 0,
        )
      if (!isReleasedByDate(currentEpisode.airDate)) {
        return undefined
      }
      const nextWatched = !currentEpisode.watched
      const nextEpisodes = {
        ...currentSeason.episodes,
        [episodeKey]: {
          ...currentEpisode,
          watched: nextWatched,
          watchCount: nextWatched && !currentEpisode.watched ? currentEpisode.watchCount + 1 : 0,
        },
      }
      const releasedEpisodes = Object.values(nextEpisodes).filter((episode) => isReleasedByDate(episode.airDate))
      const areAllEpisodesWatched =
        releasedEpisodes.length > 0 && releasedEpisodes.every((episode) => episode.watched)
      const nextSeasons = {
        ...baseSeasons,
        [String(season.seasonNumber)]: {
          ...currentSeason,
          watched: areAllEpisodesWatched,
          watchCount: areAllEpisodesWatched ? Math.max(currentSeason.watchCount, 1) : 0,
          episodes: nextEpisodes,
        },
      }
      const seriesState = deriveSeriesStateFromSeasons(nextSeasons)

      return optimisticallyUpdateMediaRecord(uid!, media, {
        seasons: nextSeasons,
        consumed: seriesState.consumed,
        consumeCount: seriesState.consumeCount,
      })
    },
    onError: (_error, variables, context) => {
      rollbackMediaRecord(uid!, variables.media, context)
      pushMediaToast(pushToast, variables.media, 'error', t('toast.error.generic'))
    },
    onSuccess: async (_, variables) => {
      await invalidateLibraryQueries(uid!, variables.media)
      syncLibraryStoreFromCache(uid!)
      const nextRecord = await syncLibraryQueriesFromServer(uid!, variables.media)
      const nextEpisode =
        nextRecord?.seasons?.[String(variables.season.seasonNumber)]?.episodes?.[String(variables.episodeNumber)]
      pushMediaToast(
        pushToast,
        variables.media,
        'success',
        buildEpisodeToastMessage(
          t,
          variables.season.seasonNumber,
          variables.episodeNumber,
          Boolean(nextEpisode?.watched),
        ),
        'watched',
      )
    },
  })
}

export const useIncrementEpisodeReplayMutation = (uid: string | null) => {
  const { t } = useTranslation()
  const pushToast = useToastStore((state) => state.push)

  return useMutation({
    mutationFn: async ({
      media,
      season,
      episodeNumber,
    }: {
      media: MediaDetails
      season: SeasonDetails
      episodeNumber: number
    }) => {
      await incrementEpisodeReplay(uid!, media, season, episodeNumber)
    },
    onMutate: async ({ media, season, episodeNumber }) => {
      await queryClient.cancelQueries({ queryKey: getLibraryListQueryKey(uid) })
      const current =
        queryClient.getQueryData<UserMediaRecord | null>(
          getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId),
        ) ?? null
      const baseSeasons = synthesizeRecordSeasons(current, media)
      const currentSeason = synthesizeSeasonProgress(current, season)
      const episodeKey = String(episodeNumber)
      const currentEpisode = currentSeason.episodes[episodeKey]
      if (!currentEpisode) {
        return undefined
      }

      const nextEpisodes = {
        ...currentSeason.episodes,
        [episodeKey]: {
          ...currentEpisode,
          watched: true,
          watchCount: currentEpisode.watchCount + 1,
        },
      }
      const releasedEpisodes = Object.values(nextEpisodes).filter((episode) => isReleasedByDate(episode.airDate))
      const areAllEpisodesWatched =
        releasedEpisodes.length > 0 && releasedEpisodes.every((episode) => episode.watched)
      const nextSeasons = {
        ...baseSeasons,
        [String(season.seasonNumber)]: {
          ...currentSeason,
          watched: areAllEpisodesWatched,
          watchCount: areAllEpisodesWatched
            ? Math.max(currentSeason.watchCount, currentEpisode.watchCount + 1, 1)
            : 0,
          episodes: nextEpisodes,
        },
      }

      return optimisticallyUpdateMediaRecord(uid!, media, {
        seasons: nextSeasons,
        ...deriveSeriesStateFromSeasons(nextSeasons),
      })
    },
    onSuccess: async (_, variables) => {
      await invalidateLibraryQueries(uid!, variables.media)
      syncLibraryStoreFromCache(uid!)
      pushMediaToast(pushToast, variables.media, 'success', t('toast.success.episodeReplayAdded'), 'rewatch')
    },
    onError: (_error, variables, context) => {
      rollbackMediaRecord(uid!, variables.media, context)
      pushMediaToast(pushToast, variables.media, 'error', t('toast.error.generic'))
    },
  })
}

export const useDecrementEpisodeReplayMutation = (uid: string | null) => {
  const { t } = useTranslation()
  const pushToast = useToastStore((state) => state.push)

  return useMutation({
    mutationFn: async ({
      media,
      season,
      episodeNumber,
    }: {
      media: MediaDetails
      season: SeasonDetails
      episodeNumber: number
    }) => {
      await decrementEpisodeReplay(uid!, media, season, episodeNumber)
    },
    onMutate: async ({ media, season, episodeNumber }) => {
      await queryClient.cancelQueries({ queryKey: getLibraryListQueryKey(uid) })
      const current =
        queryClient.getQueryData<UserMediaRecord | null>(
          getLibraryRecordQueryKey(uid, media.provider, media.mediaType, media.sourceId),
        ) ?? null
      const baseSeasons = synthesizeRecordSeasons(current, media)
      const currentSeason = synthesizeSeasonProgress(current, season)
      const episodeKey = String(episodeNumber)
      const currentEpisode = currentSeason.episodes[episodeKey]
      if (!currentEpisode) {
        return undefined
      }

      const nextEpisodeWatchCount = Math.max(0, currentEpisode.watchCount - 1)
      const nextEpisodes = {
        ...currentSeason.episodes,
        [episodeKey]: {
          ...currentEpisode,
          watched: nextEpisodeWatchCount > 0,
          watchCount: nextEpisodeWatchCount,
        },
      }
      const releasedEpisodes = Object.values(nextEpisodes).filter((episode) => isReleasedByDate(episode.airDate))
      const areAllEpisodesWatched =
        releasedEpisodes.length > 0 && releasedEpisodes.every((episode) => episode.watched)
      const nextSeasonWatchCount = areAllEpisodesWatched
        ? Math.max(1, Math.min(currentSeason.watchCount, ...Object.values(nextEpisodes).map((episode) => episode.watchCount)))
        : 0
      const nextSeasons = {
        ...baseSeasons,
        [String(season.seasonNumber)]: {
          ...currentSeason,
          watched: areAllEpisodesWatched,
          watchCount: nextSeasonWatchCount,
          episodes: nextEpisodes,
        },
      }

      return optimisticallyUpdateMediaRecord(uid!, media, {
        seasons: nextSeasons,
        ...deriveSeriesStateFromSeasons(nextSeasons),
      })
    },
    onSuccess: async (_, variables) => {
      await invalidateLibraryQueries(uid!, variables.media)
      syncLibraryStoreFromCache(uid!)
      pushMediaToast(pushToast, variables.media, 'success', t('toast.success.episodeReplayRemoved'), 'rewatch')
    },
    onError: (_error, variables, context) => {
      rollbackMediaRecord(uid!, variables.media, context)
      pushMediaToast(pushToast, variables.media, 'error', t('toast.error.generic'))
    },
  })
}
