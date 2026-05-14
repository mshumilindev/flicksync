export type HomeSectionKey = 'movies' | 'shows' | 'games'

export type CatalogProvider = 'tmdb' | 'rawg'

export type MediaType = 'movie' | 'tv' | 'game'
export type ExploreTabKey =
  | 'youMightLike'
  | 'mostPopular'
  | 'trendingToday'
  | 'trendingThisWeek'
  | 'trendingThisMonth'

export type ExploreVibeOptions = {
  query: string
  format: 'movie' | 'series' | 'game' | 'anything'
  timeOfDay: 'sunrise' | 'daylight' | 'goldenHour' | 'primeTime' | 'lateNight'
  season: 'spring' | 'summer' | 'autumn' | 'winter'
  mood: 'comfort' | 'fun' | 'dark' | 'mindBending' | 'romantic' | 'adventure' | 'adrenaline'
  commitment: 'quick' | 'feature' | 'doubleFeature' | 'binge' | 'longPlay'
  energy: 'gentle' | 'balanced' | 'focused' | 'intense'
}

export type GamePlatform =
  | 'pc'
  | 'playstation'
  | 'xbox'
  | 'nintendo'
  | 'ios'
  | 'android'
  | 'mac'
  | 'linux'

export type ExternalRating = {
  source: string
  value: number
  scale: number
}

export type TrailerSource = {
  provider: 'youtube' | 'vimeo' | 'dailymotion'
  embedUrl: string
  watchUrl: string
}

export type HomeMediaProgress = {
  kind: MediaType
  complete: boolean
  consumeCount: number
  airedTotal?: number
  watchedAired?: number
  leftAired?: number
  upcomingCount?: number
}

export type HomeMediaItem = {
  id: string
  sourceId: string
  provider: CatalogProvider
  mediaType: MediaType
  title: string
  popularity: number | null
  year: string | null
  releaseDate: string | null
  released: boolean
  runtimeMinutes: number | null
  rating: number | null
  ratingScale: number
  ratingSource: string
  secondaryRatings?: ExternalRating[]
  progress?: HomeMediaProgress
  imageUrl: string | null
  description: string
  metaLabel?: string | null
  platforms: GamePlatform[]
}

export type HomeMediaSection = {
  key: HomeSectionKey
  items: HomeMediaItem[]
}

export type SearchActorItem = {
  id: string
  sourceId: string
  provider: 'tmdb'
  name: string
  popularity: number | null
  imageUrl: string | null
  knownForDepartment: string | null
}

export type CatalogSearchResults = {
  media: HomeMediaItem[]
  actors: SearchActorItem[]
}

export type CalendarEntry = {
  id: string
  title: string
  subtitle: string
  releaseDate: string
  imageUrl: string | null
  provider: CatalogProvider
  mediaType: MediaType
  sourceId: string
}

export type MediaDetails = {
  provider: CatalogProvider
  mediaType: MediaType
  sourceId: string
  title: string
  tagline: string
  description: string
  imageUrl: string | null
  backdropUrl: string | null
  year: string | null
  releaseDate: string | null
  released: boolean
  runtimeMinutes: number | null
  rating: number | null
  ratingScale: number
  ratingSource: string
  secondaryRatings: ExternalRating[]
  genres: string[]
  status: string | null
  runtime: string | null
  platforms: GamePlatform[]
  seasons: SeasonSummary[]
  developerName: string | null
  developerIconUrl: string | null
  watchLink: string | null
  watchLabel: string | null
  trailerUrl: string | null
  trailerSources?: TrailerSource[]
  cast: CastMember[]
  castGroups?: CastGroup[]
  warnings: string[]
  highlights: string[]
  metadata: DetailMetadataItem[]
  relatedTitles: {
    title: string
    items: HomeMediaItem[]
  } | null
}

export type MediaDetailsEnhancements = {
  cast: CastMember[]
  castGroups?: CastGroup[]
  warnings: string[]
  highlights: string[]
  relatedTitles: {
    title: string
    items: HomeMediaItem[]
  } | null
}

export type DetailMetadataLogo = {
  imageUrl: string
  label: string
  href: string | null
}

export type DetailMetadataItem = {
  labelKey: string
  value: string
  logos?: DetailMetadataLogo[]
}

export type SeasonSummary = {
  seasonNumber: number
  name: string
  isSpecial: boolean
  overview: string
  imageUrl: string | null
  fallbackImageUrl: string | null
  airDate: string | null
  year: string | null
  episodeCount: number
  rating: number | null
  ratingScale: number
  ratingSource: string
  secondaryRatings?: ExternalRating[]
}

export type EpisodeDetails = {
  episodeNumber: number
  seasonNumber: number
  name: string
  overview: string
  stillUrl: string | null
  fallbackImageUrl: string | null
  runtimeMinutes: number | null
  runtime: string | null
  airDate: string | null
  year: string | null
  rating: number | null
  ratingScale: number
  ratingSource: string
  secondaryRatings: ExternalRating[]
  cast: CastMember[]
  castGroups?: CastGroup[]
  warnings: string[]
  highlights: string[]
}

export type SeasonDetails = {
  provider: CatalogProvider
  mediaType: 'tv'
  sourceId: string
  seasonNumber: number
  title: string
  showTitle: string
  overview: string
  imageUrl: string | null
  fallbackImageUrl: string | null
  airDate: string | null
  year: string | null
  episodeCount: number
  rating: number | null
  ratingScale: number
  ratingSource: string
  secondaryRatings: ExternalRating[]
  cast: CastMember[]
  castGroups?: CastGroup[]
  warnings: string[]
  highlights: string[]
  episodes: EpisodeDetails[]
}

export type CastMember = {
  id: string
  name: string
  character: string | null
  imageUrl: string | null
  seasonCount?: number
  totalEpisodeCount?: number
  localEpisodeCount?: number
  estimatedScreenMinutes?: number
  isDeceased: boolean
  isRussian: boolean
  isUkrainian: boolean
}

export type CastGroup = {
  key: string
  title: string
  cast: CastMember[]
}

export type ActorCreditsItem = {
  id: string
  provider: CatalogProvider
  mediaType: Extract<MediaType, 'movie' | 'tv'>
  sourceId: string
  title: string
  year: string | null
  releaseDate: string | null
  released: boolean
  imageUrl: string | null
  role: string | null
}

export type ActorDetails = {
  id: string
  name: string
  biography: string
  imageUrl: string | null
  knownForDepartment: string | null
  isDeceased: boolean
  isRussian: boolean
  isUkrainian: boolean
  warnings: string[]
  highlights: string[]
  credits: ActorCreditsItem[]
}
