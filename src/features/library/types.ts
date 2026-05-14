import type { CatalogProvider, GamePlatform, MediaType } from '@/features/discover/types'

export type UserEpisodeProgress = {
  episodeNumber: number
  name: string
  watched: boolean
  watchCount: number
  userRating: number | null
  runtimeMinutes: number | null
  airDate: string | null
}

export type UserSeasonProgress = {
  seasonNumber: number
  name: string
  watched: boolean
  watchCount: number
  userRating: number | null
  episodeCount: number
  runtimeMinutes: number | null
  airDate: string | null
  episodes: Record<string, UserEpisodeProgress>
}

export type UserMediaRecord = {
  id: string
  provider: CatalogProvider
  mediaType: MediaType
  sourceId: string
  title: string
  description?: string
  imageUrl: string | null
  releaseDate: string | null
  released: boolean
  runtimeMinutes: number | null
  externalRating: number | null
  platforms: GamePlatform[]
  userRating: number | null
  isWishlisted: boolean
  isFavourite: boolean
  abandoned: boolean
  consumed: boolean
  consumeCount: number
  seasons: Record<string, UserSeasonProgress>
  createdAt?: unknown
  updatedAt?: unknown
}

export type LibrarySummary = {
  followedShows: number
  watchedEpisodes: number
  unwatchedEpisodes: number
  watchedMovies: number
  unwatchedMovies: number
  gamesPlayed: number
  gamesToPlay: number
  wishlistedSeries: number
  wishlistedMovies: number
  wishlistedGames: number
  watchedSeries: number
  unwatchedSeries: number
  moviesWatchMinutes: number
  seriesWatchMinutes: number
}
