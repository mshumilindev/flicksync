import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'

import { fetchMediaShellDetails } from '@/features/discover/api'
import type {
  EpisodeDetails,
  MediaDetails,
  SeasonDetails,
  SeasonSummary,
} from '@/features/discover/types'
import type {
  LibrarySummary,
  UserEpisodeProgress,
  UserMediaRecord,
  UserSeasonProgress,
} from '@/features/library/types'
import { i18n } from '@/shared/i18n'
import { db } from '@/lib/firebase/firebase'

const libraryDocId = (provider: string, mediaType: string, sourceId: string) =>
  `${provider}_${mediaType}_${sourceId}`

const profileDocRef = (uid: string) => doc(db, 'profiles', uid)

const libraryDocRef = (uid: string, provider: string, mediaType: string, sourceId: string) =>
  doc(db, 'profiles', uid, 'library', libraryDocId(provider, mediaType, sourceId))
const notificationDocRef = (uid: string, notificationId: string) =>
  doc(db, 'profiles', uid, 'notifications', notificationId)

const ensureProfileDoc = async (uid: string) => {
  await setDoc(
    profileDocRef(uid),
    {
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

const emptySeasonProgressFromSummary = (season: SeasonSummary): UserSeasonProgress => ({
  seasonNumber: season.seasonNumber,
  name: season.name,
  watched: false,
  watchCount: 0,
  userRating: null,
  episodeCount: season.episodeCount,
  runtimeMinutes: null,
  airDate: season.airDate,
  episodes: {},
})

const todayIsoDate = () => new Date().toISOString().slice(0, 10)

const isReleasedByDate = (value: string | null | undefined, today = todayIsoDate()) =>
  !value || value <= today

const episodeToProgress = (episode: EpisodeDetails): UserEpisodeProgress => ({
  episodeNumber: episode.episodeNumber,
  name: episode.name,
  watched: false,
  watchCount: 0,
  userRating: null,
  runtimeMinutes: episode.runtimeMinutes,
  airDate: episode.airDate,
})

const episodeToProgressWithInheritedWatchState = (
  episode: EpisodeDetails,
  watched: boolean,
  watchCount: number,
): UserEpisodeProgress => ({
  ...episodeToProgress(episode),
  watched,
  watchCount,
})

const seasonEpisodesToRuntime = (episodes: EpisodeDetails[]) =>
  episodes.reduce((total, episode) => total + (episode.runtimeMinutes ?? 0), 0)

const resetSeasonProgress = (season: UserSeasonProgress): UserSeasonProgress => ({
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
})

const markSeasonProgressWatched = (season: UserSeasonProgress): UserSeasonProgress => {
  const today = todayIsoDate()
  const nextEpisodes = Object.fromEntries(
    Object.entries(season.episodes ?? {}).map(([episodeKey, episode]) => {
      const isReleased = isReleasedByDate(episode.airDate, today)

      return [
        episodeKey,
        {
          ...episode,
          watched: isReleased,
          watchCount: isReleased ? Math.max(episode.watchCount, 0) + 1 : 0,
        },
      ]
    }),
  )
  const releasedEpisodes = Object.values(nextEpisodes).filter((episode) =>
    isReleasedByDate(episode.airDate, today),
  )
  const hasReleasedEpisodes = releasedEpisodes.length > 0
  const allReleasedEpisodesWatched = releasedEpisodes.every((episode) => episode.watched)
  const canMarkSeasonWatched = isReleasedByDate(season.airDate, today) || hasReleasedEpisodes

  return {
    ...season,
    watched: canMarkSeasonWatched && allReleasedEpisodesWatched,
    watchCount:
      canMarkSeasonWatched && allReleasedEpisodesWatched
        ? Math.max(season.watchCount, 0) + 1
        : 0,
    episodes: nextEpisodes,
  }
}

const syncSeasonCompletionFromEpisodes = (season: UserSeasonProgress): UserSeasonProgress => {
  const today = todayIsoDate()
  const releasedEpisodes = Object.values(season.episodes ?? {}).filter((episode) =>
    isReleasedByDate(episode.airDate, today),
  )
  const hasReleasedEpisodes = releasedEpisodes.length > 0
  const seasonCanBeWatched = isReleasedByDate(season.airDate, today) || hasReleasedEpisodes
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

const isSeasonRelevantForConsumption = (season: UserSeasonProgress, today: string) => {
  if (season.seasonNumber === 0) {
    return false
  }

  if (!season.airDate || season.airDate <= today) {
    return true
  }

  return Object.values(season.episodes ?? {}).some((episode) => !episode.airDate || episode.airDate <= today)
}

const deriveSeriesStateFromSeasons = (seasons: Record<string, UserSeasonProgress>) => {
  const today = todayIsoDate()
  const seasonList = Object.values(seasons).filter((season) => isSeasonRelevantForConsumption(season, today))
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
    consumeCount: Math.max(
      1,
      Math.min(...seasonList.map((season) => Math.max(season.watchCount, 1))),
    ),
  }
}

const ensureLibraryDoc = async (uid: string, media: MediaDetails) => {
  const hydratedMedia =
    media.mediaType === 'tv' && media.seasons.length === 0
      ? await fetchMediaShellDetails(media.provider, media.mediaType, media.sourceId).catch(() => media)
      : media
  const fallbackRecord: UserMediaRecord = {
    id: libraryDocId(hydratedMedia.provider, hydratedMedia.mediaType, hydratedMedia.sourceId),
    provider: hydratedMedia.provider,
    mediaType: hydratedMedia.mediaType,
    sourceId: hydratedMedia.sourceId,
    title: hydratedMedia.title,
    description: hydratedMedia.description,
    imageUrl: hydratedMedia.imageUrl,
    releaseDate: hydratedMedia.releaseDate,
    released: hydratedMedia.released,
    runtimeMinutes: hydratedMedia.runtimeMinutes,
    externalRating: hydratedMedia.rating,
    platforms: hydratedMedia.platforms,
    userRating: null,
    isWishlisted: false,
    isFavourite: false,
    abandoned: false,
    consumed: false,
    consumeCount: 0,
    seasons:
      hydratedMedia.mediaType === 'tv'
        ? Object.fromEntries(
            hydratedMedia.seasons.map((season) => [
              String(season.seasonNumber),
              emptySeasonProgressFromSummary(season),
            ]),
          )
        : {},
  }
  const ref = libraryDocRef(uid, hydratedMedia.provider, hydratedMedia.mediaType, hydratedMedia.sourceId)

  try {
    await ensureProfileDoc(uid)
    const snapshot = await getDoc(ref)

    if (snapshot.exists()) {
      const existing = snapshot.data() as UserMediaRecord

      await setDoc(
        ref,
        {
          title: hydratedMedia.title,
          description: hydratedMedia.description,
          imageUrl: hydratedMedia.imageUrl,
          releaseDate: hydratedMedia.releaseDate,
          released: hydratedMedia.released,
          runtimeMinutes: hydratedMedia.runtimeMinutes,
          externalRating: hydratedMedia.rating,
          platforms: hydratedMedia.platforms,
          ...(hydratedMedia.mediaType === 'tv'
            ? {
                seasons: {
                  ...Object.fromEntries(
                    hydratedMedia.seasons.map((season) => [
                      String(season.seasonNumber),
                      existing.seasons?.[String(season.seasonNumber)] ??
                        emptySeasonProgressFromSummary(season),
                    ]),
                  ),
                },
              }
            : {}),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      )

      const updated = await getDoc(ref)
      return updated.data() as UserMediaRecord
    }

    const initialRecord: UserMediaRecord = {
      ...fallbackRecord,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }

    await setDoc(ref, initialRecord, { merge: true })
    const created = await getDoc(ref)
    return (created.data() as UserMediaRecord | undefined) ?? fallbackRecord
  } catch (error) {
    console.error('Failed to access Firebase library document', error)
    throw error
  }
}

export const fetchUserLibrary = async (uid: string) => {
  try {
    const snapshot = await getDocs(collection(db, 'profiles', uid, 'library'))
    const records = snapshot.docs.map((document) => {
      const data = document.data() as UserMediaRecord

      return {
        ...data,
        abandoned: data.abandoned ?? false,
      }
    })

    const hydratedRecords = await Promise.all(
      records.map(async (record) => {
        try {
          const media = await fetchMediaShellDetails(record.provider, record.mediaType, record.sourceId)
          const nextRecord = {
            ...record,
            title: media.title,
            description: media.description,
            imageUrl: media.imageUrl,
            releaseDate: media.releaseDate,
            released: media.released,
            runtimeMinutes: media.runtimeMinutes,
            externalRating: media.rating,
            platforms: media.platforms,
          }
          const hasChanges =
            record.title !== nextRecord.title ||
            (record.description ?? '') !== (nextRecord.description ?? '') ||
            record.imageUrl !== nextRecord.imageUrl ||
            record.releaseDate !== nextRecord.releaseDate ||
            record.released !== nextRecord.released ||
            record.runtimeMinutes !== nextRecord.runtimeMinutes ||
            record.externalRating !== nextRecord.externalRating ||
            JSON.stringify(record.platforms ?? []) !== JSON.stringify(nextRecord.platforms ?? [])

          if (hasChanges) {
            await setDoc(
              libraryDocRef(uid, record.provider, record.mediaType, record.sourceId),
              {
                title: media.title,
                description: media.description,
                imageUrl: media.imageUrl,
                releaseDate: media.releaseDate,
                released: media.released,
                runtimeMinutes: media.runtimeMinutes,
                externalRating: media.rating,
                platforms: media.platforms,
                updatedAt: serverTimestamp(),
              },
              { merge: true },
            )
          }

          return nextRecord
        } catch {
          return record
        }
      }),
    )

    return hydratedRecords
  } catch (error) {
    console.error('Failed to fetch Firebase library records', error)
    throw error
  }
}

export const syncReleasedWishlistItems = async (uid: string, items: UserMediaRecord[]) => {
  const wishlistedItems = items.filter((item) => item.isWishlisted)
  if (wishlistedItems.length === 0) {
    return [] as UserMediaRecord[]
  }

  const promoted: UserMediaRecord[] = []

  await Promise.all(
    wishlistedItems.map(async (item) => {
      try {
        const media = await fetchMediaShellDetails(item.provider, item.mediaType, item.sourceId)
        if (!media.released) {
          return
        }

        const ref = libraryDocRef(uid, item.provider, item.mediaType, item.sourceId)
        const nextRecord: UserMediaRecord = {
          ...item,
          title: media.title,
          description: media.description,
          imageUrl: media.imageUrl,
          releaseDate: media.releaseDate,
          released: media.released,
          runtimeMinutes: media.runtimeMinutes,
          externalRating: media.rating,
          platforms: media.platforms,
          isWishlisted: false,
          isFavourite: true,
          abandoned: false,
        }

        await setDoc(
          ref,
          {
            title: media.title,
            description: media.description,
            imageUrl: media.imageUrl,
            releaseDate: media.releaseDate,
            released: media.released,
            runtimeMinutes: media.runtimeMinutes,
            externalRating: media.rating,
            platforms: media.platforms,
            isWishlisted: false,
            isFavourite: true,
            abandoned: false,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        )

        await setDoc(
          notificationDocRef(uid, `release_${item.id}`),
          {
            type: 'release',
            title: i18n.t('notificationsLibrary.releaseTitle', { title: media.title }),
            body: i18n.t('notificationsLibrary.releaseBody'),
            href: `/title/${media.provider}/${media.mediaType}/${media.sourceId}`,
            media: {
              id: item.id,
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
              secondaryRatings: media.secondaryRatings,
              imageUrl: media.imageUrl,
              description: media.description,
              platforms: media.platforms,
            },
            updatedAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            readAt: null,
          },
          { merge: true },
        )

        promoted.push(nextRecord)
      } catch {
        // ignore a single failed title so the whole sync still completes
      }
    }),
  )

  return promoted
}

export const fetchUserMediaRecord = async (
  uid: string,
  provider: string,
  mediaType: string,
  sourceId: string,
) => {
  try {
    const ref = libraryDocRef(uid, provider, mediaType, sourceId)
    const snapshot = await getDoc(ref)

    if (!snapshot.exists()) {
      return null
    }

    const data = snapshot.data() as UserMediaRecord

    const record = {
      ...data,
      abandoned: data.abandoned ?? false,
    }

    try {
      const media = await fetchMediaShellDetails(record.provider, record.mediaType, record.sourceId)
      const nextRecord = {
        ...record,
        title: media.title,
        description: media.description,
        imageUrl: media.imageUrl,
        releaseDate: media.releaseDate,
        released: media.released,
        runtimeMinutes: media.runtimeMinutes,
        externalRating: media.rating,
        platforms: media.platforms,
      }
      const hasChanges =
        record.title !== nextRecord.title ||
        (record.description ?? '') !== (nextRecord.description ?? '') ||
        record.imageUrl !== nextRecord.imageUrl ||
        record.releaseDate !== nextRecord.releaseDate ||
        record.released !== nextRecord.released ||
        record.runtimeMinutes !== nextRecord.runtimeMinutes ||
        record.externalRating !== nextRecord.externalRating ||
        JSON.stringify(record.platforms ?? []) !== JSON.stringify(nextRecord.platforms ?? [])

      if (hasChanges) {
        await setDoc(
          ref,
          {
            title: media.title,
            description: media.description,
            imageUrl: media.imageUrl,
            releaseDate: media.releaseDate,
            released: media.released,
            runtimeMinutes: media.runtimeMinutes,
            externalRating: media.rating,
            platforms: media.platforms,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        )
      }

      return nextRecord
    } catch {
      return record
    }
  } catch (error) {
    console.error('Failed to fetch Firebase library record', error)
    throw error
  }
}

export const toggleWishlist = async (uid: string, media: MediaDetails) => {
  const current = await ensureLibraryDoc(uid, media)
  const nextValue = !current.isWishlisted

  try {
    await ensureProfileDoc(uid)
    const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
    await setDoc(
      ref,
      {
        isWishlisted: nextValue,
        ...(nextValue ? { isFavourite: false, abandoned: false, consumed: false, consumeCount: 0 } : {}),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    )
  } catch (error) {
    console.error('Failed to sync wishlist change to Firebase', error)
    throw error
  }
}

export const toggleFavourite = async (uid: string, media: MediaDetails) => {
  const current = await ensureLibraryDoc(uid, media)
  const nextValue = !current.isFavourite

  try {
    await ensureProfileDoc(uid)
    const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
    await setDoc(
      ref,
      {
        isFavourite: nextValue,
        isWishlisted: nextValue ? false : current.isWishlisted,
        abandoned: nextValue ? false : current.abandoned,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    )
  } catch (error) {
    console.error('Failed to sync favourite change to Firebase', error)
    throw error
  }
}

export const toggleAbandoned = async (uid: string, media: MediaDetails) => {
  if (media.mediaType !== 'tv') {
    return
  }

  const current = await ensureLibraryDoc(uid, media)
  const nextValue = !current.abandoned

  try {
    await ensureProfileDoc(uid)
    const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
    await setDoc(
      ref,
      {
        abandoned: nextValue,
        ...(nextValue
          ? {
              consumed: false,
              consumeCount: 0,
            }
          : {}),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    )
  } catch (error) {
    console.error('Failed to sync abandoned change to Firebase', error)
    throw error
  }
}

export const toggleConsumed = async (uid: string, media: MediaDetails) => {
  const current = await ensureLibraryDoc(uid, media)
  const nextConsumed = !current.consumed
  const nextConsumeCount =
    nextConsumed && !current.consumed ? current.consumeCount + 1 : 0
  const nextSeasons =
    media.mediaType === 'tv'
      ? Object.fromEntries(
          Object.entries(current.seasons ?? {}).map(([seasonKey, season]) => [
            seasonKey,
            nextConsumed ? markSeasonProgressWatched(season) : resetSeasonProgress(season),
          ]),
        )
      : current.seasons
  try {
    await ensureProfileDoc(uid)
    const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
    await setDoc(
      ref,
      {
        consumed: nextConsumed,
        consumeCount: nextConsumeCount,
        ...(media.mediaType === 'tv' ? { seasons: nextSeasons } : {}),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    )
  } catch (error) {
    console.error('Failed to sync consumed change to Firebase', error)
    throw error
  }
}

export const incrementReplay = async (uid: string, media: MediaDetails) => {
  const current = await ensureLibraryDoc(uid, media)
  const nextSeasons =
    media.mediaType === 'tv'
      ? Object.fromEntries(
          Object.entries(current.seasons ?? {}).map(([seasonKey, season]) => [
            seasonKey,
            markSeasonProgressWatched(season),
          ]),
        )
      : current.seasons
  try {
    await ensureProfileDoc(uid)
    const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
    await setDoc(
      ref,
      {
        consumed: true,
        consumeCount: current.consumeCount + 1,
        ...(media.mediaType === 'tv' ? { seasons: nextSeasons } : {}),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    )
  } catch (error) {
    console.error('Failed to sync replay change to Firebase', error)
    throw error
  }
}

export const decrementConsumed = async (uid: string, media: MediaDetails) => {
  const current = await ensureLibraryDoc(uid, media)
  const nextCount = Math.max(0, current.consumeCount - 1)
  const nextConsumed = nextCount > 0
  const nextSeasons =
    media.mediaType === 'tv'
      ? Object.fromEntries(
          Object.entries(current.seasons ?? {}).map(([seasonKey, season]) => [
            seasonKey,
            nextConsumed ? season : resetSeasonProgress(season),
          ]),
        )
      : current.seasons

  try {
    await ensureProfileDoc(uid)
    const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
    await setDoc(
      ref,
      {
        consumed: nextConsumed,
        consumeCount: nextCount,
        ...(media.mediaType === 'tv' ? { seasons: nextSeasons } : {}),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    )
  } catch (error) {
    console.error('Failed to sync consumed decrement to Firebase', error)
    throw error
  }
}

export const setMediaRating = async (uid: string, media: MediaDetails, rating: number | null) => {
  const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
  await ensureLibraryDoc(uid, media)

  await setDoc(
    ref,
    {
      userRating: rating,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export const ensureSeasonProgress = async (
  uid: string,
  media: MediaDetails,
  season: SeasonDetails,
) => {
  const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
  const current = await ensureLibraryDoc(uid, media)
  const key = String(season.seasonNumber)
  const existingSeason = current.seasons?.[key]

  if (existingSeason) {
    const mergedEpisodes = {
      ...Object.fromEntries(
        season.episodes.map((episode) => [
          String(episode.episodeNumber),
          existingSeason.episodes?.[String(episode.episodeNumber)] ??
            episodeToProgressWithInheritedWatchState(
              episode,
              existingSeason.watched && isReleasedByDate(episode.airDate),
              existingSeason.watched && isReleasedByDate(episode.airDate)
                ? Math.max(existingSeason.watchCount, 1)
                : 0,
            ),
        ]),
      ),
    }

    await setDoc(
      ref,
      {
        seasons: {
          [key]: {
            ...existingSeason,
            name: season.title,
            airDate: season.airDate,
            episodeCount: season.episodeCount,
            runtimeMinutes: seasonEpisodesToRuntime(season.episodes),
            episodes: mergedEpisodes,
          },
        },
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    )

    const refreshed = await getDoc(ref)
    return refreshed.data() as UserMediaRecord
  }

  const today = todayIsoDate()
  const inheritedWatchCount = current.consumed ? Math.max(current.consumeCount, 1) : 0
  const seasonProgress = syncSeasonCompletionFromEpisodes({
    seasonNumber: season.seasonNumber,
    name: season.title,
    watched: false,
    watchCount: inheritedWatchCount,
    userRating: null,
    episodeCount: season.episodeCount,
    runtimeMinutes: seasonEpisodesToRuntime(season.episodes),
    airDate: season.airDate,
    episodes: Object.fromEntries(
      season.episodes.map((episode) => [
        String(episode.episodeNumber),
        episodeToProgressWithInheritedWatchState(
          episode,
          current.consumed && isReleasedByDate(episode.airDate, today),
          current.consumed && isReleasedByDate(episode.airDate, today) ? inheritedWatchCount : 0,
        ),
      ]),
    ),
  })

  await setDoc(
    ref,
    {
      seasons: {
        [key]: seasonProgress,
      },
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )

  const refreshed = await getDoc(ref)
  return refreshed.data() as UserMediaRecord
}

export const toggleSeasonWatched = async (
  uid: string,
  media: MediaDetails,
  season: SeasonDetails,
) => {
  if (!isReleasedByDate(season.airDate) && !season.episodes.some((episode) => isReleasedByDate(episode.airDate))) {
    return
  }

  const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
  const current = await ensureSeasonProgress(uid, media, season)
  const key = String(season.seasonNumber)
  const currentSeason = current.seasons[key]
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
    ...current.seasons,
    [key]: {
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

  await setDoc(
    ref,
    {
      seasons: nextSeasons,
      consumed: seriesState.consumed,
      consumeCount: seriesState.consumeCount,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export const incrementSeasonReplay = async (
  uid: string,
  media: MediaDetails,
  season: SeasonDetails,
) => {
  const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
  const current = await ensureSeasonProgress(uid, media, season)
  const key = String(season.seasonNumber)
  const currentSeason = current.seasons[key]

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

  await setDoc(
    ref,
    {
      seasons: {
        [key]: {
          ...syncSeasonCompletionFromEpisodes({
            ...currentSeason,
            watchCount: currentSeason.watchCount + 1,
            episodes: nextEpisodes,
          }),
          episodes: nextEpisodes,
        },
      },
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export const decrementSeasonReplay = async (
  uid: string,
  media: MediaDetails,
  season: SeasonDetails,
) => {
  const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
  const current = await ensureSeasonProgress(uid, media, season)
  const key = String(season.seasonNumber)
  const currentSeason = current.seasons[key]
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

  await setDoc(
    ref,
    {
      seasons: {
        [key]: {
          ...currentSeason,
          watched: nextWatchCount > 0,
          watchCount: nextWatchCount,
          episodes: nextEpisodes,
        },
      },
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export const setSeasonRating = async (
  uid: string,
  media: MediaDetails,
  season: SeasonDetails,
  rating: number | null,
) => {
  const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
  const current = await ensureSeasonProgress(uid, media, season)

  await setDoc(
    ref,
    {
      seasons: {
        [String(season.seasonNumber)]: {
          ...current.seasons[String(season.seasonNumber)],
          userRating: rating,
        },
      },
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export const toggleEpisodeWatched = async (
  uid: string,
  media: MediaDetails,
  season: SeasonDetails,
  episodeNumber: number,
) => {
  const seasonEpisode = season.episodes.find((episode) => episode.episodeNumber === episodeNumber)
  if (!seasonEpisode || !isReleasedByDate(seasonEpisode.airDate)) {
    return
  }

  const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
  const current = await ensureSeasonProgress(uid, media, season)
  const seasonKey = String(season.seasonNumber)
  const currentSeason = current.seasons[seasonKey]
  const episodeKey = String(episodeNumber)
  const currentEpisode = currentSeason.episodes[episodeKey]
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
    ...current.seasons,
    [seasonKey]: {
      ...currentSeason,
      watched: areAllEpisodesWatched,
      watchCount: areAllEpisodesWatched ? Math.max(currentSeason.watchCount, 1) : 0,
      episodes: nextEpisodes,
    },
  }
  const seriesState = deriveSeriesStateFromSeasons(nextSeasons)

  await setDoc(
    ref,
    {
      seasons: nextSeasons,
      consumed: seriesState.consumed,
      consumeCount: seriesState.consumeCount,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export const incrementEpisodeReplay = async (
  uid: string,
  media: MediaDetails,
  season: SeasonDetails,
  episodeNumber: number,
) => {
  const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
  const current = await ensureSeasonProgress(uid, media, season)
  const seasonKey = String(season.seasonNumber)
  const episodeKey = String(episodeNumber)
  const currentSeason = current.seasons[seasonKey]
  const currentEpisode = currentSeason.episodes[episodeKey]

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
    ...current.seasons,
    [seasonKey]: {
      ...currentSeason,
      watched: areAllEpisodesWatched,
      watchCount: areAllEpisodesWatched
        ? Math.max(currentSeason.watchCount, currentEpisode.watchCount + 1, 1)
        : 0,
      episodes: nextEpisodes,
    },
  }
  const seriesState = deriveSeriesStateFromSeasons(nextSeasons)

  await setDoc(
    ref,
    {
      seasons: nextSeasons,
      consumed: seriesState.consumed,
      consumeCount: seriesState.consumeCount,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export const decrementEpisodeReplay = async (
  uid: string,
  media: MediaDetails,
  season: SeasonDetails,
  episodeNumber: number,
) => {
  const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
  const current = await ensureSeasonProgress(uid, media, season)
  const seasonKey = String(season.seasonNumber)
  const episodeKey = String(episodeNumber)
  const currentSeason = current.seasons[seasonKey]
  const currentEpisode = currentSeason.episodes[episodeKey]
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
    ...current.seasons,
    [seasonKey]: {
      ...currentSeason,
      watched: areAllEpisodesWatched,
      watchCount: nextSeasonWatchCount,
      episodes: nextEpisodes,
    },
  }
  const seriesState = deriveSeriesStateFromSeasons(nextSeasons)

  await setDoc(
    ref,
    {
      seasons: nextSeasons,
      consumed: seriesState.consumed,
      consumeCount: seriesState.consumeCount,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export const setEpisodeRating = async (
  uid: string,
  media: MediaDetails,
  season: SeasonDetails,
  episodeNumber: number,
  rating: number | null,
) => {
  const ref = libraryDocRef(uid, media.provider, media.mediaType, media.sourceId)
  const current = await ensureSeasonProgress(uid, media, season)
  const seasonKey = String(season.seasonNumber)
  const episodeKey = String(episodeNumber)
  const currentSeason = current.seasons[seasonKey]

  await setDoc(
    ref,
    {
      seasons: {
        [seasonKey]: {
          ...currentSeason,
          episodes: {
            ...currentSeason.episodes,
            [episodeKey]: {
              ...currentSeason.episodes[episodeKey],
              userRating: rating,
            },
          },
        },
      },
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export const buildLibrarySummary = (items: UserMediaRecord[]): LibrarySummary => {
  const summary: LibrarySummary = {
    followedShows: 0,
    watchedEpisodes: 0,
    unwatchedEpisodes: 0,
    watchedMovies: 0,
    unwatchedMovies: 0,
    gamesPlayed: 0,
    gamesToPlay: 0,
    wishlistedSeries: 0,
    wishlistedMovies: 0,
    wishlistedGames: 0,
    watchedSeries: 0,
    unwatchedSeries: 0,
    moviesWatchMinutes: 0,
    seriesWatchMinutes: 0,
  }
  const today = new Date().toISOString().slice(0, 10)

  for (const item of items) {
    if (item.mediaType === 'movie') {
      if (item.isFavourite && item.consumed) {
        summary.watchedMovies += 1
        summary.moviesWatchMinutes += (item.runtimeMinutes ?? 0) * Math.max(item.consumeCount, 1)
      } else if (item.isFavourite && item.released) {
        summary.unwatchedMovies += 1
      }

      if (item.isWishlisted) {
        summary.wishlistedMovies += 1
      }
    }

    if (item.mediaType === 'game') {
      if (item.isFavourite && item.consumed) {
        summary.gamesPlayed += 1
      } else if (item.isFavourite && item.released) {
        summary.gamesToPlay += 1
      }

      if (item.isWishlisted) {
        summary.wishlistedGames += 1
      }
    }

    if (item.mediaType === 'tv') {
      if (item.isFavourite && !item.abandoned) {
        summary.followedShows += 1
        let hasWatchedSeason = false
        let hasUnwatchedSeason = false

        for (const season of Object.values(item.seasons ?? {})) {
          if (season.seasonNumber === 0) {
            continue
          }

          const seasonEpisodes = Object.values(season.episodes ?? {})
          const releasedSeasonEpisodes = seasonEpisodes.filter(
            (episode) => !episode.airDate || episode.airDate <= today,
          )

          if (season.watched) {
            hasWatchedSeason = true
          } else {
            hasUnwatchedSeason = true
          }

          if (seasonEpisodes.length === 0) {
            if (season.watched) {
              summary.watchedEpisodes += season.episodeCount
              summary.seriesWatchMinutes +=
                (season.runtimeMinutes ?? (item.runtimeMinutes ?? 0) * season.episodeCount) *
                Math.max(season.watchCount, 1)
            } else if (!season.airDate || season.airDate <= today) {
              summary.unwatchedEpisodes += season.episodeCount
            }
            continue
          }

          for (const episode of releasedSeasonEpisodes) {
            if (episode.watched) {
              summary.watchedEpisodes += 1
              summary.seriesWatchMinutes +=
                (episode.runtimeMinutes ?? 0) * Math.max(episode.watchCount, 1)
            } else {
              summary.unwatchedEpisodes += 1
            }
          }
        }

        if (hasWatchedSeason) {
          summary.watchedSeries += 1
        }
        if (hasUnwatchedSeason || (!hasWatchedSeason && item.released)) {
          summary.unwatchedSeries += 1
        }
      }

      if (item.abandoned) {
        for (const season of Object.values(item.seasons ?? {})) {
          if (season.seasonNumber === 0) {
            continue
          }

          for (const episode of Object.values(season.episodes ?? {})) {
            if (episode.airDate && episode.airDate > today) {
              continue
            }

            if (episode.watched) {
              summary.watchedEpisodes += 1
              summary.seriesWatchMinutes +=
                (episode.runtimeMinutes ?? 0) * Math.max(episode.watchCount, 1)
            }
          }
        }
      }
 
      if (item.isWishlisted) {
        summary.wishlistedSeries += 1
      }
    }
  }

  return summary
}
