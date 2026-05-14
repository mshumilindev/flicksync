import type { HomeMediaItem, HomeMediaProgress } from '@/features/discover/types'
import type { UserMediaRecord } from '@/features/library/types'
import { i18n } from '@/shared/i18n'

type ProgressSeasonMeta = {
  seasonNumber: number
  airDate: string | null
  episodeCount: number
  isSpecial?: boolean
}

const buildLibraryProgress = (
  item: UserMediaRecord,
  seasonsOverride: ProgressSeasonMeta[] | null = null,
): HomeMediaProgress => {
  const today = new Date().toISOString().slice(0, 10)

  if (item.mediaType === 'movie') {
    return {
      kind: 'movie',
      complete: item.consumed,
      consumeCount: item.consumeCount,
    }
  }

  if (item.mediaType === 'game') {
    return {
      kind: 'game',
      complete: item.consumed,
      consumeCount: item.consumeCount,
    }
  }

  const storedSeasons = Object.values(item.seasons ?? {}).filter((season) => season.seasonNumber !== 0)
  const totals = (
    seasonsOverride?.filter((season) => season.seasonNumber !== 0 && !season.isSpecial) ?? storedSeasons
  ).reduce(
    (accumulator, season) => {
      const storedSeason = item.seasons?.[String(season.seasonNumber)]
      const hasEpisodeBreakdown = Object.keys(storedSeason?.episodes ?? {}).length > 0
      const isSeasonReleased = !season.airDate || season.airDate <= today

      if (!hasEpisodeBreakdown) {
        if (isSeasonReleased) {
          accumulator.airedTotal += season.episodeCount
          if (storedSeason?.watched || item.consumed) {
            accumulator.watchedAired += season.episodeCount
          }
        }

        return accumulator
      }

      const storedEpisodes = Object.values(storedSeason?.episodes ?? {})
      const trackedEpisodesCount = storedEpisodes.length

      if (isSeasonReleased) {
        accumulator.airedTotal += season.episodeCount
        accumulator.watchedAired += storedEpisodes.filter((episode) => episode.watched).length

        const missingEpisodes = Math.max(0, season.episodeCount - trackedEpisodesCount)
        if (missingEpisodes > 0 && (storedSeason?.watched || item.consumed)) {
          accumulator.watchedAired += missingEpisodes
        }
      } else {
        accumulator.upcomingCount += Math.max(0, season.episodeCount - trackedEpisodesCount)
      }

      return accumulator
    },
    { airedTotal: 0, watchedAired: 0, upcomingCount: 0 },
  )
  const airedTotal = totals.airedTotal
  const watchedAired = totals.watchedAired
  const leftAired = Math.max(0, airedTotal - watchedAired)

  return {
    kind: 'tv',
    complete: airedTotal > 0 ? leftAired === 0 && watchedAired > 0 : false,
    consumeCount: item.consumeCount,
    airedTotal,
    watchedAired,
    leftAired,
    upcomingCount: totals.upcomingCount,
  }
}

export const mapLibraryItemToMediaCard = (item: UserMediaRecord): HomeMediaItem => ({
  id: item.id,
  sourceId: item.sourceId,
  provider: item.provider,
  mediaType: item.mediaType,
  title: item.title,
  popularity: null,
  year: item.releaseDate?.slice(0, 4) ?? null,
  releaseDate: item.releaseDate,
  released: item.released,
  runtimeMinutes: item.runtimeMinutes,
  rating: item.externalRating,
  ratingScale: item.mediaType === 'game' ? 5 : 10,
  ratingSource: item.mediaType === 'game' ? 'RAWG' : 'IMDb',
  progress: buildLibraryProgress(item),
  imageUrl: item.imageUrl,
  description: item.description ?? '',
  metaLabel:
    item.mediaType === 'tv'
      ? (() => {
          const seasonCount = Object.values(item.seasons ?? {}).filter((season) => season.seasonNumber > 0).length
          return seasonCount > 0 ? i18n.t('details.seasonCount', { count: seasonCount }) : null
        })()
      : null,
  platforms: item.platforms ?? [],
})

export const mapLibraryItemToMediaCardWithSeasons = (
  item: UserMediaRecord,
  seasons: ProgressSeasonMeta[] | null | undefined,
): HomeMediaItem => ({
  ...mapLibraryItemToMediaCard(item),
  progress: buildLibraryProgress(item, seasons ?? null),
})
