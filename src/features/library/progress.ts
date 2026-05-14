import type {
  EpisodeDetails,
  SeasonSummary,
} from '@/features/discover/types'
import type {
  UserEpisodeProgress,
  UserSeasonProgress,
} from '@/features/library/types'

export const emptySeasonProgressFromSummary = (season: SeasonSummary): UserSeasonProgress => ({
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

export const todayIsoDate = () => new Date().toISOString().slice(0, 10)

export const isReleasedByDate = (value: string | null | undefined, today = todayIsoDate()) =>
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

export const episodeToProgressWithInheritedWatchState = (
  episode: EpisodeDetails,
  watched: boolean,
  watchCount: number,
): UserEpisodeProgress => ({
  ...episodeToProgress(episode),
  watched,
  watchCount,
})

export const seasonEpisodesToRuntime = (episodes: EpisodeDetails[]) =>
  episodes.reduce((total, episode) => total + (episode.runtimeMinutes ?? 0), 0)

export const resetSeasonProgress = (season: UserSeasonProgress): UserSeasonProgress => ({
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

export const markSeasonProgressWatched = (season: UserSeasonProgress): UserSeasonProgress => {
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

export const syncSeasonCompletionFromEpisodes = (season: UserSeasonProgress): UserSeasonProgress => {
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

export const deriveSeriesStateFromSeasons = (seasons: Record<string, UserSeasonProgress>) => {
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
