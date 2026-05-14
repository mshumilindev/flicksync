import type {
  CatalogSearchResults,
  CatalogProvider,
  CalendarEntry,
  EpisodeDetails,
  ExploreTabKey,
  ExploreVibeOptions,
  GamePlatform,
  HomeMediaItem,
  HomeMediaSection,
  HomeSectionKey,
  MediaDetails,
  MediaType,
  SeasonDetails,
  SeasonSummary,
  CastMember,
  CastGroup,
  ExternalRating,
  ActorDetails,
  ActorCreditsItem,
  SearchActorItem,
  MediaDetailsEnhancements,
  TrailerSource,
} from '@/features/discover/types'
import { i18n } from '@/shared/i18n'
import { formatRuntimeDuration } from '@/shared/i18n/formatters'
import { resolveSupportedLanguage } from '@/shared/i18n/locales'

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p'
const RAWG_BASE_URL = 'https://api.rawg.io/api'
const OMDB_BASE_URL = 'https://www.omdbapi.com/'
const HOME_SECTION_LIMIT = 6

const TMDB_LANGUAGE_MAP: Record<string, string> = {
  en: 'en-US',
  uk: 'uk-UA',
  pl: 'pl-PL',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES',
  it: 'it-IT',
  pt: 'pt-PT',
  nl: 'nl-NL',
  sv: 'sv-SE',
  no: 'no-NO',
  da: 'da-DK',
  fi: 'fi-FI',
  cs: 'cs-CZ',
  sk: 'sk-SK',
  hu: 'hu-HU',
  ro: 'ro-RO',
  bg: 'bg-BG',
  el: 'el-GR',
  tr: 'tr-TR',
  hr: 'hr-HR',
  sr: 'sr-RS',
  sl: 'sl-SI',
  et: 'et-EE',
  lv: 'lv-LV',
  lt: 'lt-LT',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ko: 'ko-KR',
}

const getTmdbLanguage = () => {
  const resolved = resolveSupportedLanguage(i18n.resolvedLanguage || i18n.language)
  return TMDB_LANGUAGE_MAP[resolved ?? 'en'] ?? 'en-US'
}

const getTmdbLanguageSequence = () => {
  const primary = getTmdbLanguage()
  return [primary, 'en-US'].filter(
    (language, index, list) => list.indexOf(language) === index,
  )
}

const getExternalContentLanguageHeader = () => {
  const primary = getTmdbLanguage()
  const fallbacks = ['uk-UA', 'en-US', 'en']

  return [primary, ...fallbacks]
    .filter((language, index, list) => list.indexOf(language) === index)
    .map((language, index) =>
      index === 0 ? language : `${language};q=${(1 - index * 0.1).toFixed(1)}`,
    )
    .join(', ')
}

type CuratedUniverseConfig = {
  title: string
  titles: Set<string>
  exactTitles?: string[]
  tmdbCompanyIds?: number[]
}

type TmdbMovie = {
  id: number
  title: string
  popularity?: number
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  release_date: string
  vote_average: number
  genres?: Array<{ id: number; name: string }>
  status?: string
  runtime?: number | null
  tagline?: string
  original_language?: string
  production_countries?: Array<{ iso_3166_1: string; name: string }>
  belongs_to_collection?: { id: number; name: string; poster_path: string | null; backdrop_path: string | null } | null
  production_companies?: Array<{ id: number; name: string; logo_path: string | null; origin_country: string }>
}

type TmdbSeasonSummary = {
  air_date: string | null
  episode_count: number
  name: string
  overview: string
  poster_path: string | null
  season_number: number
  vote_average?: number
}

type TmdbTv = {
  id: number
  name: string
  popularity?: number
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  first_air_date: string
  vote_average: number
  genres?: Array<{ id: number; name: string }>
  status?: string
  number_of_seasons?: number | null
  episode_run_time?: number[]
  tagline?: string
  original_language?: string
  origin_country?: string[]
  seasons?: TmdbSeasonSummary[]
  networks?: Array<{ id: number; name: string; logo_path: string | null }>
}

type TmdbMovieDetailsResponse = TmdbMovie & {
  credits?: TmdbCreditsResponse
  external_ids?: { imdb_id?: string | null }
  videos?: TmdbListResponse<{
    key: string
    site: string
    type: string
    official?: boolean
  }>
}

type TmdbTvDetailsResponse = TmdbTv & {
  credits?: TmdbCreditsResponse
  aggregate_credits?: TmdbAggregateCreditsResponse
  external_ids?: { imdb_id?: string | null }
  recommendations?: TmdbListResponse<TmdbSearchMediaResponse>
  similar?: TmdbListResponse<TmdbSearchMediaResponse>
  videos?: TmdbListResponse<{
    key: string
    site: string
    type: string
    official?: boolean
  }>
}

type TmdbListResponse<TItem> = {
  results: TItem[]
}

type TmdbCollectionDetails = {
  id: number
  name: string
  parts: TmdbMovie[]
}

type TmdbSearchMediaResponse = {
  id: number
  title?: string
  name?: string
  popularity?: number
  overview: string
  poster_path: string | null
  release_date?: string
  first_air_date?: string
  vote_average: number
}

type TmdbSearchResult = {
  id: number
  media_type: 'movie' | 'tv' | 'person'
  title?: string
  name?: string
  popularity?: number
  overview: string
  poster_path: string | null
  profile_path?: string | null
  release_date?: string
  first_air_date?: string
  vote_average: number
  known_for_department?: string
}

type RawgGame = {
  id: number
  name: string
  added?: number
  background_image: string | null
  released: string | null
  rating: number
  description_raw?: string
  metacritic?: number | null
  genres?: Array<{ id: number; name: string }>
  playtime?: number | null
  developers?: Array<{ id: number; name: string }>
  parent_platforms?: Array<{ platform: { id: number; name: string; slug: string } }>
  platforms?: Array<{ platform: { id: number; name: string; slug: string } }>
}

type TmdbEpisode = {
  id: number
  episode_number: number
  season_number: number
  name: string
  overview: string
  still_path: string | null
  runtime?: number | null
  air_date: string | null
  vote_average: number
  guest_stars?: TmdbCreditCast[]
}

type TmdbSeasonDetailsResponse = {
  air_date: string | null
  episodes: TmdbEpisode[]
  name: string
  overview: string
  poster_path: string | null
  season_number: number
  vote_average?: number
  credits?: TmdbCreditsResponse
}

type TmdbEpisodeExternalIds = {
  imdb_id?: string | null
}

type TmdbCreditCast = {
  id: number
  name: string
  character?: string | null
  profile_path: string | null
}

type TmdbCreditsResponse = {
  cast: TmdbCreditCast[]
}

type TmdbAggregateCreditCast = {
  id: number
  name: string
  profile_path: string | null
  roles?: Array<{ character?: string | null; episode_count?: number | null }>
}

type TmdbAggregateCreditsResponse = {
  cast: TmdbAggregateCreditCast[]
}

type TmdbPerson = {
  id: number
  name: string
  biography: string
  profile_path: string | null
  known_for_department: string | null
  deathday?: string | null
  place_of_birth?: string | null
}

type TmdbPersonCredit = {
  id: number
  media_type: 'movie' | 'tv'
  title?: string
  name?: string
  poster_path: string | null
  release_date?: string
  first_air_date?: string
  character?: string | null
}

type TmdbCombinedCredits = {
  cast: TmdbPersonCredit[]
}

type OmdbResponse = {
  imdbRating?: string
  Ratings?: Array<{ Source: string; Value: string }>
  Response?: string
}

const HOME_SECTION_CONFIG = {
  movies: {
    key: 'movies',
    provider: 'tmdb',
    mediaType: 'movie',
    endpoint: '/movie/popular',
  },
  shows: {
    key: 'shows',
    provider: 'tmdb',
    mediaType: 'tv',
    endpoint: '/tv/popular',
  },
  games: {
    key: 'games',
    provider: 'rawg',
    mediaType: 'game',
    endpoint: '/games',
  },
} as const satisfies Record<
  HomeSectionKey,
  {
    key: HomeSectionKey
    provider: CatalogProvider
    mediaType: MediaType
    endpoint: string
  }
>

const TMDB_SECTION_KEYS: HomeSectionKey[] = ['movies', 'shows']
const RAWG_SECTION_KEYS: HomeSectionKey[] = ['games']

const extractYear = (value: string | null | undefined) => {
  if (!value) {
    return null
  }

  return value.slice(0, 4)
}

const isReleased = (value: string | null | undefined) => {
  if (!value) {
    return false
  }

  return value <= new Date().toISOString().slice(0, 10)
}

const normalizeTmdbImage = (
  path: string | null,
  size: 'w92' | 'w185' | 'w342' | 'w500' | 'w780',
) => {
  if (!path) {
    return null
  }

  return `${TMDB_IMAGE_BASE_URL}/${size}${path}`
}

const resolveWatchLink = (name: string | null | undefined) => {
  if (!name) {
    return null
  }

  const normalized = name.toLowerCase()

  if (normalized.includes('hbo') || normalized.includes('max')) {
    return 'https://www.max.com/'
  }
  if (normalized.includes('netflix')) {
    return 'https://www.netflix.com/'
  }
  if (normalized.includes('prime')) {
    return 'https://www.primevideo.com/'
  }
  if (normalized.includes('disney')) {
    return 'https://www.disneyplus.com/'
  }
  if (normalized.includes('apple')) {
    return 'https://tv.apple.com/'
  }
  if (normalized.includes('hulu')) {
    return 'https://www.hulu.com/'
  }

  return null
}

const buildMetadataLogos = (
  companies: Array<{ name: string; logo_path: string | null }> | undefined,
  href: string | null,
) =>
  (companies ?? [])
    .filter((company) => company.logo_path)
    .map((company) => ({
      imageUrl: normalizeTmdbImage(company.logo_path, 'w185')!,
      label: company.name,
      href,
    }))

const tokenizeTitle = (value: string | null | undefined) =>
  (value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 4)

const normalizeSearchText = (value: string | null | undefined) =>
  (value ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const hasSharedTitleToken = (left: string | null | undefined, right: string | null | undefined) => {
  const leftTokens = new Set(tokenizeTitle(left))
  const rightTokens = tokenizeTitle(right)

  return rightTokens.some((token) => leftTokens.has(token))
}

const hasClearCollectionRelationship = (
  title: string,
  collectionName: string | null | undefined,
  items: HomeMediaItem[],
) => {
  if (!collectionName || items.length < 2) {
    return false
  }

  return hasSharedTitleToken(title, collectionName)
}

const normalizeUniverseTitle = (value: string | null | undefined) =>
  (value ?? '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const createCuratedUniverseConfig = (
  title: string,
  options: {
    exactTitles?: string[]
    tmdbCompanyIds?: number[]
  } = {},
): CuratedUniverseConfig => ({
  title,
  exactTitles: options.exactTitles,
  tmdbCompanyIds: options.tmdbCompanyIds,
  titles: new Set((options.exactTitles ?? []).map((item) => normalizeUniverseTitle(item))),
})

const CURATED_UNIVERSE_CONFIGS: CuratedUniverseConfig[] = [
  createCuratedUniverseConfig('Breaking Bad Universe', {
    exactTitles: ['Breaking Bad', 'Better Call Saul', 'El Camino: A Breaking Bad Movie'],
  }),
  createCuratedUniverseConfig('The Walking Dead Universe', {
    exactTitles: [
      'The Walking Dead',
      'Fear the Walking Dead',
      'The Walking Dead: Dead City',
      'The Walking Dead: Daryl Dixon',
      'The Walking Dead: The Ones Who Live',
      'Tales of the Walking Dead',
      'The Walking Dead: World Beyond',
    ],
  }),
  createCuratedUniverseConfig('Game of Thrones Universe', {
    exactTitles: ['Game of Thrones', 'House of the Dragon', 'A Knight of the Seven Kingdoms'],
  }),
  createCuratedUniverseConfig('The Boys Universe', {
    exactTitles: ['The Boys', 'Gen V', 'The Boys Presents: Diabolical'],
  }),
  createCuratedUniverseConfig('Star Trek Universe', {
    exactTitles: [
      'Star Trek',
      'Star Trek: The Animated Series',
      'Star Trek: The Next Generation',
      'Star Trek: Deep Space Nine',
      'Star Trek: Voyager',
      'Star Trek: Enterprise',
      'Star Trek: Discovery',
      'Star Trek: Picard',
      'Star Trek: Strange New Worlds',
      'Star Trek: Lower Decks',
      'Star Trek: Prodigy',
      'Section 31',
    ],
  }),
  createCuratedUniverseConfig('NCIS Universe', {
    exactTitles: ['NCIS', 'NCIS: Los Angeles', 'NCIS: Hawaiʻi', 'NCIS: New Orleans', 'NCIS: Sydney'],
  }),
  createCuratedUniverseConfig('CSI Universe', {
    exactTitles: ['CSI: Crime Scene Investigation', 'CSI: Miami', 'CSI: NY', 'CSI: Cyber', 'CSI: Vegas'],
  }),
  createCuratedUniverseConfig('Law & Order Universe', {
    exactTitles: [
      'Law & Order',
      'Law & Order: Special Victims Unit',
      'Law & Order: Criminal Intent',
      'Law & Order: Organized Crime',
      'Law & Order: Trial by Jury',
      'Law & Order: LA',
      'Law & Order Toronto: Criminal Intent',
    ],
  }),
  createCuratedUniverseConfig('Chicago Universe', {
    exactTitles: ['Chicago Fire', 'Chicago P.D.', 'Chicago Med', 'Chicago Justice'],
  }),
  createCuratedUniverseConfig('FBI Universe', {
    exactTitles: ['FBI', 'FBI: Most Wanted', 'FBI: International', 'CIA'],
  }),
]

const getCuratedUniverseForTitle = (title: string | null | undefined) => {
  const normalizedTitle = normalizeUniverseTitle(title)

  if (!normalizedTitle) {
    return null
  }

  return CURATED_UNIVERSE_CONFIGS.find((config) => config.titles.has(normalizedTitle)) ?? null
}

const dedupeHomeItems = (items: HomeMediaItem[]) => {
  const deduped = new Map<string, HomeMediaItem>()

  items.forEach((item) => {
    const key = `${item.provider}:${item.mediaType}:${item.sourceId}`
    const existing = deduped.get(key)

    if (!existing) {
      deduped.set(key, item)
      return
    }

    deduped.set(
      key,
      getSearchPriorityScore(item) > getSearchPriorityScore(existing)
        ? {
            ...existing,
            ...item,
            secondaryRatings:
              item.secondaryRatings && item.secondaryRatings.length > 0
                ? item.secondaryRatings
                : existing.secondaryRatings,
            platforms: item.platforms.length > 0 ? item.platforms : existing.platforms,
          }
        : existing,
    )
  })

  return [...deduped.values()]
}

const getSearchPriorityScore = (item: HomeMediaItem) => {
  let score = item.popularity ?? 0

  score += (item.rating ?? 0) * (item.ratingScale === 100 ? 0.3 : 6)
  score += item.released ? 15 : -8
  score += item.imageUrl ? 6 : 0
  score += item.description.trim().length > 0 ? 3 : 0
  score += item.year ? 1 : 0

  return score
}

const buildSearchQueryVariants = (query: string) => {
  const trimmed = query.trim()

  if (!trimmed) {
    return []
  }

  const compact = trimmed.replace(/\s+/g, ' ')
  const deaccented = compact
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()

  return [compact, deaccented].filter((value, index, list) => value && list.indexOf(value) === index)
}

const getSearchLanguages = (query: string) => {
  const normalizedQuery = normalizeSearchText(query)
  const languages = getTmdbLanguageSequence()

  if (/[а-яіїєґ]/i.test(normalizedQuery)) {
    return ['uk-UA', ...languages].filter((language, index, list) => list.indexOf(language) === index)
  }

  return languages
}

const collectSettledItems = <TItem>(results: PromiseSettledResult<TItem[]>[]) =>
  results
    .filter((result): result is PromiseFulfilledResult<TItem[]> => result.status === 'fulfilled')
    .flatMap((result) => result.value)

const dedupeSearchItems = (items: HomeMediaItem[]) => dedupeHomeItems(items)

const dedupeActorSearchItems = (items: SearchActorItem[]) => {
  const deduped = new Map<string, SearchActorItem>()

  items.forEach((item) => {
    const key = `${item.provider}:${item.sourceId}`
    const existing = deduped.get(key)

    if (!existing || (item.popularity ?? 0) > (existing.popularity ?? 0)) {
      deduped.set(key, item)
    }
  })

  return [...deduped.values()]
}

const rankSearchItems = (items: HomeMediaItem[], page: number) =>
  dedupeSearchItems(items)
    .sort((left, right) => getSearchPriorityScore(right) - getSearchPriorityScore(left))
    .slice(0, page === 1 ? 36 : 90)

const normalizeGamePlatforms = (game: RawgGame): GamePlatform[] => {
  const sourcePlatforms = [...(game.parent_platforms ?? []), ...(game.platforms ?? [])]
  const normalized = new Set<GamePlatform>()

  sourcePlatforms.forEach(({ platform }) => {
    const slug = platform.slug.toLowerCase()
    const name = platform.name.toLowerCase()

    if (slug.includes('pc') || name.includes('pc') || name.includes('windows')) normalized.add('pc')
    else if (slug.includes('playstation') || name.includes('playstation')) normalized.add('playstation')
    else if (slug.includes('xbox') || name.includes('xbox')) normalized.add('xbox')
    else if (slug.includes('nintendo') || name.includes('nintendo') || slug.includes('switch')) normalized.add('nintendo')
    else if (slug === 'ios' || name.includes('ios')) normalized.add('ios')
    else if (slug === 'android' || name.includes('android')) normalized.add('android')
    else if (slug === 'mac' || name.includes('mac')) normalized.add('mac')
    else if (slug === 'linux' || name.includes('linux')) normalized.add('linux')
  })

  return [...normalized]
}

const resolveTrailerSources = (
  videos?: TmdbListResponse<{
    key: string
    site: string
    type: string
    official?: boolean
  }>,
): TrailerSource[] =>
  (videos?.results ?? [])
    .filter((video) => ['Trailer', 'Teaser'].includes(video.type))
    .map((video) => {
      const site = video.site.toLowerCase()

      if (site === 'youtube') {
        return {
          provider: 'youtube' as const,
          embedUrl: `https://www.youtube.com/embed/${video.key}`,
          watchUrl: `https://www.youtube.com/watch?v=${video.key}`,
          official: video.official ?? false,
        }
      }

      if (site === 'vimeo') {
        return {
          provider: 'vimeo' as const,
          embedUrl: `https://player.vimeo.com/video/${video.key}`,
          watchUrl: `https://vimeo.com/${video.key}`,
          official: video.official ?? false,
        }
      }

      if (site === 'dailymotion') {
        return {
          provider: 'dailymotion' as const,
          embedUrl: `https://www.dailymotion.com/embed/video/${video.key}`,
          watchUrl: `https://www.dailymotion.com/video/${video.key}`,
          official: video.official ?? false,
        }
      }

      return null
    })
    .filter(
      (
        source,
      ): source is TrailerSource & {
        official: boolean
      } => source !== null,
    )
    .sort((left, right) => Number(right.official) - Number(left.official))
    .map((source) => ({
      provider: source.provider,
      embedUrl: source.embedUrl,
      watchUrl: source.watchUrl,
    }))

const rankActorSearchItems = (items: SearchActorItem[], page: number) =>
  [...items]
    .sort((left, right) => (right.popularity ?? 0) - (left.popularity ?? 0))
    .slice(0, page === 1 ? 60 : 240)

const GENRE_QUERY_PREFIX = 'genre:'

const parseGenreSearchQuery = (query: string) => {
  const trimmed = query.trim()
  if (!trimmed.toLowerCase().startsWith(GENRE_QUERY_PREFIX)) {
    return null
  }

  const genre = trimmed.slice(GENRE_QUERY_PREFIX.length).trim()
  return genre.length > 0 ? genre : null
}

const resolveTmdbGenreId = async (mediaType: 'movie' | 'tv', genreName: string) => {
  const tmdbApiKey = import.meta.env.VITE_TMDB_API_KEY?.trim()
  if (!tmdbApiKey) {
    return null
  }

  const url = new URL(`${TMDB_BASE_URL}/genre/${mediaType}/list`)
  url.searchParams.set('api_key', tmdbApiKey)
  url.searchParams.set('language', getTmdbLanguage())

  const response = await fetchJson<{ genres: Array<{ id: number; name: string }> }>(url.toString())
  const normalizedGenre = normalizeSearchText(genreName)

  return (
    response.genres.find((genre) => normalizeSearchText(genre.name) === normalizedGenre)?.id ?? null
  )
}

const resolveRawgGenreSlug = async (genreName: string) => {
  const rawgApiKey = import.meta.env.VITE_RAWG_API_KEY?.trim()
  if (!rawgApiKey) {
    return null
  }

  const url = new URL(`${RAWG_BASE_URL}/genres`)
  url.searchParams.set('key', rawgApiKey)
  url.searchParams.set('page_size', '40')

  const response = await fetchJson<{ results: Array<{ slug: string; name: string }> }>(url.toString())
  const normalizedGenre = normalizeSearchText(genreName)

  return response.results.find((genre) => normalizeSearchText(genre.name) === normalizedGenre)?.slug ?? null
}

const fetchGenreCatalog = async (genreName: string): Promise<CatalogSearchResults> => {
  const tmdbApiKey = import.meta.env.VITE_TMDB_API_KEY?.trim()
  const rawgApiKey = import.meta.env.VITE_RAWG_API_KEY?.trim()
  const mediaResults: HomeMediaItem[] = []

  if (tmdbApiKey) {
    const [movieGenreId, tvGenreId] = await Promise.all([
      resolveTmdbGenreId('movie', genreName),
      resolveTmdbGenreId('tv', genreName),
    ])

    if (movieGenreId) {
      const url = new URL(`${TMDB_BASE_URL}/discover/movie`)
      url.searchParams.set('api_key', tmdbApiKey)
      url.searchParams.set('language', getTmdbLanguage())
      url.searchParams.set('sort_by', 'vote_average.desc')
      url.searchParams.set('vote_count.gte', '120')
      url.searchParams.set('with_genres', String(movieGenreId))
      url.searchParams.set('page', '1')

      const response = await fetchJson<TmdbListResponse<TmdbMovie>>(url.toString()).catch(() => null)
      mediaResults.push(...(response?.results ?? []).map(mapTmdbMovie))
    }

    if (tvGenreId) {
      const url = new URL(`${TMDB_BASE_URL}/discover/tv`)
      url.searchParams.set('api_key', tmdbApiKey)
      url.searchParams.set('language', getTmdbLanguage())
      url.searchParams.set('sort_by', 'vote_average.desc')
      url.searchParams.set('vote_count.gte', '80')
      url.searchParams.set('with_genres', String(tvGenreId))
      url.searchParams.set('page', '1')

      const response = await fetchJson<TmdbListResponse<TmdbTv>>(url.toString()).catch(() => null)
      mediaResults.push(...(response?.results ?? []).map(mapTmdbShow))
    }
  }

  if (rawgApiKey) {
    const genreSlug = await resolveRawgGenreSlug(genreName)

    if (genreSlug) {
      const url = new URL(`${RAWG_BASE_URL}/games`)
      url.searchParams.set('key', rawgApiKey)
      url.searchParams.set('genres', genreSlug)
      url.searchParams.set('page_size', '24')
      url.searchParams.set('ordering', '-rating')

      const response = await fetchJson<{ results: RawgGame[] }>(url.toString()).catch(() => null)
      mediaResults.push(...(response?.results ?? []).map(mapRawgGame))
    }
  }

  return {
    media: dedupeHomeItems(mediaResults).sort((left, right) => getSearchPriorityScore(right) - getSearchPriorityScore(left)),
    actors: [],
  }
}

const fetchTmdbDiscoverByCompanies = async (
  endpoint: 'movie' | 'tv',
  companyIds: number[],
): Promise<HomeMediaItem[]> => {
  const tmdbApiKey = import.meta.env.VITE_TMDB_API_KEY?.trim()

  if (!tmdbApiKey || companyIds.length === 0) {
    return []
  }

  const pages = await Promise.allSettled(
    Array.from({ length: 2 }, (_, pageIndex) => {
      const url = new URL(`${TMDB_BASE_URL}/discover/${endpoint}`)
      url.searchParams.set('api_key', tmdbApiKey)
      url.searchParams.set('language', getTmdbLanguage())
      url.searchParams.set('page', String(pageIndex + 1))
      url.searchParams.set('sort_by', 'popularity.desc')
      url.searchParams.set('with_companies', companyIds.join('|'))

      return endpoint === 'movie'
        ? fetchJson<TmdbListResponse<TmdbMovie>>(url.toString())
        : fetchJson<TmdbListResponse<TmdbTv>>(url.toString())
    }),
  )

  return pages
    .filter((result): result is PromiseFulfilledResult<TmdbListResponse<TmdbMovie> | TmdbListResponse<TmdbTv>> => result.status === 'fulfilled')
    .flatMap((result) =>
      endpoint === 'movie'
        ? (result.value.results as TmdbMovie[]).map(mapTmdbMovie)
        : (result.value.results as TmdbTv[]).map(mapTmdbShow),
    )
}

const fetchCuratedUniverseItems = async (
  config: CuratedUniverseConfig,
  current: {
    provider: CatalogProvider
    mediaType: MediaType
    sourceId: string
  },
) => {
  const discoveredItems = config.tmdbCompanyIds
    ? (
        await Promise.all([
          fetchTmdbDiscoverByCompanies('movie', config.tmdbCompanyIds),
          fetchTmdbDiscoverByCompanies('tv', config.tmdbCompanyIds),
        ])
      ).flat()
    : []
  const exactMatchedItems = config.exactTitles?.length
    ? await fetchExactUniverseMatches(config.exactTitles)
    : []
  const items = [...discoveredItems, ...exactMatchedItems]

  return dedupeHomeItems(
    items.filter((item) => {
      if (
        item.provider === current.provider &&
        item.mediaType === current.mediaType &&
        item.sourceId === current.sourceId
      ) {
        return false
      }

      return config.titles.has(normalizeUniverseTitle(item.title))
    }),
  )
    .sort((left, right) => getSearchPriorityScore(right) - getSearchPriorityScore(left))
    .slice(0, 24)
}

const fetchDynamicUniverseItems = async (
  title: string,
  current: {
    provider: CatalogProvider
    mediaType: MediaType
    sourceId: string
  },
  seededItems: HomeMediaItem[] = [],
) => {
  void title
  void current
  void seededItems
  return []
}

const fetchExactUniverseMatches = async (titles: string[]): Promise<HomeMediaItem[]> => {
  const tmdbApiKey = import.meta.env.VITE_TMDB_API_KEY?.trim()
  const rawgApiKey = import.meta.env.VITE_RAWG_API_KEY?.trim()
  const requests: Array<Promise<HomeMediaItem[]>> = []

  titles.forEach((title) => {
    if (tmdbApiKey) {
      ;(['/search/tv', '/search/movie'] as const).forEach((endpoint) => {
        const url = new URL(`${TMDB_BASE_URL}${endpoint}`)
        url.searchParams.set('api_key', tmdbApiKey)
        url.searchParams.set('language', getTmdbLanguage())
        url.searchParams.set('query', title)
        url.searchParams.set('page', '1')

        requests.push(
          fetchJson<TmdbListResponse<TmdbSearchMediaResponse>>(url.toString()).then((response) =>
            response.results
              .map((result) =>
                endpoint === '/search/tv'
                  ? mapTmdbSearchMediaResponse(result, 'tv')
                  : mapTmdbSearchMediaResponse(result, 'movie'),
              )
              .filter((item): item is HomeMediaItem => item !== null)
              .filter((item) => normalizeUniverseTitle(item.title) === normalizeUniverseTitle(title)),
          ),
        )
      })
    }

    if (rawgApiKey) {
      const url = new URL(`${RAWG_BASE_URL}/games`)
      url.searchParams.set('key', rawgApiKey)
      url.searchParams.set('search', title)
      url.searchParams.set('page_size', '10')

      requests.push(
        fetchJson<{ results: RawgGame[] }>(url.toString()).then((response) =>
          response.results
            .map(mapRawgGame)
            .filter((item) => normalizeUniverseTitle(item.title) === normalizeUniverseTitle(title)),
        ),
      )
    }
  })

  const settled = await Promise.allSettled(requests)

  return settled
    .filter((result): result is PromiseFulfilledResult<HomeMediaItem[]> => result.status === 'fulfilled')
    .flatMap((result) => result.value)
}

const RUSSIAN_KEYWORDS = [
  'russia',
  'russian federation',
  'moscow',
  'saint petersburg',
  'st. petersburg',
  'st petersburg',
  'leningrad',
  'rsfsr',
  'russian sfsr',
  'ussr',
  'soviet union',
] as const

const UKRAINE_KEYWORDS = [
  'ukraine',
  'ukrainian',
  'kyiv',
  'kiev',
  'lviv',
  'odesa',
  'odessa',
  'kharkiv',
  'kharkov',
  'dnipro',
  'ukrainian ssr',
] as const

const RUSSIAN_ACTOR_NAME_SIGNALS = [
  'konstantin khabenskiy',
  'konstantin khabensky',
] as const

const hasRussianNarrativeSignal = (...values: Array<string | null | undefined>) => {
  const haystack = values
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  return RUSSIAN_KEYWORDS.some((keyword) => haystack.includes(keyword))
}

const hasUkraineNarrativeSignal = (...values: Array<string | null | undefined>) => {
  const haystack = values
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  return UKRAINE_KEYWORDS.some((keyword) => haystack.includes(keyword))
}

const isRussianCitizenSignal = (placeOfBirth: string | null | undefined) => {
  if (!placeOfBirth) {
    return false
  }

  const normalized = placeOfBirth.toLowerCase()
  const normalizedParts = normalized
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)

  if (normalizedParts.some(
    (part) => part === 'russia' || part === 'russian federation',
  )) {
    return true
  }

  if (normalized.includes('russian sfsr') || normalized.includes('rsfsr')) {
    return true
  }

  return ['moscow', 'saint petersburg', 'st. petersburg', 'st petersburg', 'leningrad'].some(
    (signal) => normalized.includes(signal),
  )
}

const isKnownRussianActorSignal = (name: string | null | undefined) => {
  if (!name) {
    return false
  }

  const normalized = name.trim().toLowerCase()
  return RUSSIAN_ACTOR_NAME_SIGNALS.some((signal) => normalized === signal)
}

const isUkrainianCitizenSignal = (placeOfBirth: string | null | undefined) => {
  if (!placeOfBirth) {
    return false
  }

  const normalized = placeOfBirth.toLowerCase()
  const normalizedParts = normalized
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)

  if (normalizedParts.some((part) => part === 'ukraine')) {
    return true
  }

  if (normalized.includes('ukrainian ssr')) {
    return true
  }

  return ['kyiv', 'kiev', 'lviv', 'odesa', 'odessa', 'kharkiv', 'kharkov', 'dnipro'].some(
    (signal) => normalized.includes(signal),
  )
}

const hasRussianProductionSignal = (
  originalLanguage?: string | null,
  productionSignals: string[] = [],
) => {
  const normalizedSignals = productionSignals.map((value) => value.toLowerCase())

  if (
    normalizedSignals.some(
      (value) =>
        value === 'ru' ||
        value === 'russia' ||
        value === 'russian federation' ||
        value.includes('russia'),
    )
  ) {
    return true
  }

  return originalLanguage?.toLowerCase() === 'ru'
}

const buildMediaWarnings = ({
  title,
  tagline,
  description,
  russianActorCount,
  russianProduction = false,
}: {
  title: string
  tagline?: string | null
  description?: string | null
  russianActorCount: number
  russianProduction?: boolean
}) => {
  const warnings: string[] = []

  if (hasRussianNarrativeSignal(title, tagline, description)) {
    warnings.push('Contains references to the Russian Federation.')
  }

  if (russianProduction) {
    warnings.push('Produced in the Russian Federation or released primarily as Russian-language content.')
  }

  if (russianActorCount > 0) {
    warnings.push(
      russianActorCount === 1
        ? 'Features a cast member with a recorded birthplace in Russia.'
        : 'Features cast members with recorded birthplaces in Russia.',
    )
  }

  return warnings
}

const buildMediaHighlights = ({
  title,
  tagline,
  description,
  ukrainianActorCount,
}: {
  title: string
  tagline?: string | null
  description?: string | null
  ukrainianActorCount: number
}) => {
  const highlights: string[] = []

  if (hasUkraineNarrativeSignal(title, tagline, description)) {
    highlights.push('Ukraine is referenced in this story.')
  }

  if (ukrainianActorCount > 0) {
    highlights.push(
      ukrainianActorCount === 1
        ? 'Features a cast member with a recorded birthplace in Ukraine.'
        : 'Features cast members with recorded birthplaces in Ukraine.',
    )
  }

  return highlights
}

const fetchCastSignals = async (apiKey: string, cast: CastMember[]) => {
  const uniqueIds = [...new Set(cast.map((member) => member.id))]

  if (uniqueIds.length === 0) {
    return {
      cast,
      russianActorCount: 0,
      ukrainianActorCount: 0,
    }
  }

  const personResults = await Promise.allSettled(
    uniqueIds.map((id) => {
      const personUrl = new URL(`${TMDB_BASE_URL}/person/${id}`)
      personUrl.searchParams.set('api_key', apiKey)
      personUrl.searchParams.set('language', getTmdbLanguage())
      return fetchJson<TmdbPerson>(personUrl.toString()).then((person) => [id, person] as const)
    }),
  )

  const byId = new Map(
    personResults
      .filter((result): result is PromiseFulfilledResult<readonly [string, TmdbPerson]> => result.status === 'fulfilled')
      .map((result) => result.value),
  )

  const enhancedCast = cast.map((member) => {
    const person = byId.get(member.id)
    const isRussian =
      member.isRussian || isRussianCitizenSignal(person?.place_of_birth) || isKnownRussianActorSignal(member.name)
    const isUkrainian = member.isUkrainian || isUkrainianCitizenSignal(person?.place_of_birth)
    const isDeceased = member.isDeceased || Boolean(person?.deathday)

    return {
      ...member,
      isDeceased,
      isRussian,
      isUkrainian,
    }
  })

  return {
    cast: enhancedCast,
    russianActorCount: enhancedCast.filter((member) => member.isRussian).length,
    ukrainianActorCount: enhancedCast.filter((member) => member.isUkrainian).length,
  }
}

const mapTmdbMovie = (movie: TmdbMovie): HomeMediaItem => ({
  id: `tmdb-movie-${movie.id}`,
  sourceId: String(movie.id),
  provider: 'tmdb',
  mediaType: 'movie',
  title: movie.title,
  popularity: movie.popularity ?? null,
  year: extractYear(movie.release_date),
  releaseDate: movie.release_date || null,
  released: isReleased(movie.release_date),
  runtimeMinutes: null,
  rating: movie.vote_average || null,
  ratingScale: 10,
  ratingSource: 'IMDb',
  secondaryRatings: [],
  imageUrl: normalizeTmdbImage(movie.poster_path, 'w342'),
  description: movie.overview,
  platforms: [],
})

const localizeMediaStatus = (status: string | null | undefined) => {
  if (!status) {
    return null
  }

  const normalized = status.trim().toLowerCase()
  const key =
    normalized === 'returning series'
      ? 'returningSeries'
      : normalized === 'ended'
        ? 'ended'
        : normalized === 'canceled'
          ? 'canceled'
          : normalized === 'cancelled'
            ? 'cancelled'
            : normalized === 'planned'
              ? 'planned'
              : normalized === 'in production'
                ? 'inProduction'
                : normalized === 'post production'
                  ? 'postProduction'
                  : normalized === 'released'
                    ? 'released'
                    : normalized === 'pilot'
                      ? 'pilot'
                      : normalized === 'rumored'
                        ? 'rumored'
                        : normalized === 'upcoming'
                          ? 'upcoming'
                          : null

  return key ? i18n.t(`details.statusValues.${key}`) : status
}

const toSeasonCountLabel = (count: number | null | undefined) => {
  if (!count || count <= 0) {
    return null
  }

  return i18n.t('details.seasonCount', { count })
}

const getCastGroupTitle = (kind: 'recurring' | 'seasonOnly' | 'episode' | 'movie') =>
  i18n.t(`details.castGroups.${kind}`)

const localizeKnownForDepartment = (department: string | null | undefined) => {
  if (!department) {
    return null
  }

  const normalized = department.trim().toLowerCase()
  const key =
    normalized === 'acting'
      ? 'acting'
      : normalized === 'directing'
        ? 'directing'
        : normalized === 'production'
          ? 'production'
          : normalized === 'writing'
            ? 'writing'
            : normalized === 'creator'
              ? 'creator'
              : normalized === 'crew'
                ? 'crew'
                : normalized === 'sound'
                  ? 'sound'
                  : normalized === 'editing'
                    ? 'editing'
                    : normalized === 'camera'
                      ? 'camera'
                      : normalized === 'visual effects'
                        ? 'visualEffects'
                        : normalized === 'art'
                          ? 'art'
                          : normalized === 'costume & make-up' || normalized === 'costume & makeup'
                            ? 'costumeAndMakeUp'
                            : null

  return key ? i18n.t(`actor.departments.${key}`) : department
}

const mapTmdbShow = (show: TmdbTv): HomeMediaItem => ({
  id: `tmdb-tv-${show.id}`,
  sourceId: String(show.id),
  provider: 'tmdb',
  mediaType: 'tv',
  title: show.name,
  popularity: show.popularity ?? null,
  year: extractYear(show.first_air_date),
  releaseDate: show.first_air_date || null,
  released: isReleased(show.first_air_date),
  runtimeMinutes: null,
  rating: show.vote_average || null,
  ratingScale: 10,
  ratingSource: 'IMDb',
  secondaryRatings: [],
  imageUrl: normalizeTmdbImage(show.poster_path, 'w342'),
  description: show.overview,
  metaLabel: toSeasonCountLabel(show.number_of_seasons ?? null),
  platforms: [],
})

const mapRawgGame = (game: RawgGame): HomeMediaItem => ({
  id: `rawg-game-${game.id}`,
  sourceId: String(game.id),
  provider: 'rawg',
  mediaType: 'game',
  title: game.name,
  popularity: game.added ?? null,
  year: extractYear(game.released),
  releaseDate: game.released,
  released: isReleased(game.released),
  runtimeMinutes: game.playtime ? game.playtime * 60 : null,
  rating: game.rating || null,
  ratingScale: 5,
  ratingSource: 'RAWG',
  secondaryRatings: [],
  imageUrl: game.background_image,
  description: game.description_raw ?? '',
  platforms: normalizeGamePlatforms(game),
})

const mapTmdbSeasonSummary = (season: TmdbSeasonSummary): SeasonSummary => ({
  seasonNumber: season.season_number,
  name: season.name,
  isSpecial: season.season_number === 0,
  overview: season.overview,
  imageUrl: normalizeTmdbImage(season.poster_path, 'w342'),
  fallbackImageUrl: null,
  airDate: season.air_date,
  year: extractYear(season.air_date),
  episodeCount: season.episode_count,
  rating: season.vote_average || null,
  ratingScale: 10,
  ratingSource: 'IMDb',
  secondaryRatings: [],
})

const mapTmdbEpisode = (episode: TmdbEpisode): EpisodeDetails => ({
  episodeNumber: episode.episode_number,
  seasonNumber: episode.season_number,
  name: episode.name,
  overview: episode.overview,
  stillUrl: normalizeTmdbImage(episode.still_path, 'w500'),
  fallbackImageUrl: null,
  runtimeMinutes: episode.runtime ?? null,
  runtime: toRuntimeLabel(episode.runtime),
  airDate: episode.air_date,
  year: extractYear(episode.air_date),
  rating: episode.vote_average || null,
  ratingScale: 10,
  ratingSource: 'IMDb',
  secondaryRatings: [],
  cast: [],
  warnings: [],
  highlights: [],
})

const mapTmdbCast = (member: TmdbCreditCast): CastMember => ({
  id: String(member.id),
  name: member.name,
  character: member.character ?? null,
  imageUrl: normalizeTmdbImage(member.profile_path, 'w185'),
  isDeceased: false,
  isRussian: false,
  isUkrainian: false,
})

const mapTmdbAggregateCast = (member: TmdbAggregateCreditCast): CastMember => ({
  id: String(member.id),
  name: member.name,
  character: member.roles?.[0]?.character ?? null,
  imageUrl: normalizeTmdbImage(member.profile_path, 'w185'),
  isDeceased: false,
  isRussian: false,
  isUkrainian: false,
})

const dedupeCastMembers = (cast: CastMember[]) => {
  const deduped = new Map<string, CastMember>()

  cast.forEach((member) => {
    const existing = deduped.get(member.id)

    if (!existing) {
      deduped.set(member.id, member)
      return
    }

    deduped.set(member.id, {
      ...existing,
      character: existing.character ?? member.character,
      imageUrl: existing.imageUrl ?? member.imageUrl,
      seasonCount: Math.max(existing.seasonCount ?? 0, member.seasonCount ?? 0) || undefined,
      totalEpisodeCount:
        Math.max(existing.totalEpisodeCount ?? 0, member.totalEpisodeCount ?? 0) || undefined,
      localEpisodeCount:
        Math.max(existing.localEpisodeCount ?? 0, member.localEpisodeCount ?? 0) || undefined,
      estimatedScreenMinutes:
        Math.max(existing.estimatedScreenMinutes ?? 0, member.estimatedScreenMinutes ?? 0) || undefined,
    })
  })

  return [...deduped.values()]
}

const buildSeasonAppearanceMap = (
  seasons: Array<{
    seasonNumber: number
    cast: CastMember[]
  }>,
) => {
  const map = new Map<string, Set<number>>()

  seasons.forEach(({ seasonNumber, cast }) => {
    cast.forEach((member) => {
      const seasonsForActor = map.get(member.id) ?? new Set<number>()
      seasonsForActor.add(seasonNumber)
      map.set(member.id, seasonsForActor)
    })
  })

  return map
}

const buildEpisodeAppearanceMap = (episodes: Array<{ episodeNumber: number; cast: CastMember[] }>) => {
  const map = new Map<string, Set<number>>()

  episodes.forEach(({ episodeNumber, cast }) => {
    cast.forEach((member) => {
      const episodesForActor = map.get(member.id) ?? new Set<number>()
      episodesForActor.add(episodeNumber)
      map.set(member.id, episodesForActor)
    })
  })

  return map
}

const averageRatings = (
  ratings: Array<{ value: number; scale: number; source: string }>,
): ExternalRating[] => {
  const grouped = new Map<string, { total: number; count: number; scale: number; source: string }>()

  ratings.forEach((rating) => {
    const key = `${rating.source}:${rating.scale}`
    const current = grouped.get(key) ?? {
      total: 0,
      count: 0,
      scale: rating.scale,
      source: rating.source,
    }
    current.total += rating.value
    current.count += 1
    grouped.set(key, current)
  })

  return [...grouped.values()].map((entry) => ({
    source: entry.source,
    scale: entry.scale,
    value: Number((entry.total / entry.count).toFixed(entry.scale === 100 ? 0 : 1)),
  }))
}

const getAverageEpisodeRuntime = (episodes: Array<{ runtime?: number | null }>) => {
  const runtimeValues = episodes
    .map((episode) => episode.runtime ?? 0)
    .filter((runtime) => runtime > 0)

  if (runtimeValues.length === 0) {
    return null
  }

  return Math.round(runtimeValues.reduce((total, runtime) => total + runtime, 0) / runtimeValues.length)
}

const sortCastMembers = (cast: CastMember[]) =>
  [...cast].sort((left, right) => {
    const byEstimatedScreenMinutes = (right.estimatedScreenMinutes ?? 0) - (left.estimatedScreenMinutes ?? 0)
    if (byEstimatedScreenMinutes !== 0) {
      return byEstimatedScreenMinutes
    }

    const bySeasonCount = (right.seasonCount ?? 0) - (left.seasonCount ?? 0)
    if (bySeasonCount !== 0) {
      return bySeasonCount
    }

    const byEpisodeCount = (right.localEpisodeCount ?? right.totalEpisodeCount ?? 0) - (left.localEpisodeCount ?? left.totalEpisodeCount ?? 0)
    if (byEpisodeCount !== 0) {
      return byEpisodeCount
    }

    return left.name.localeCompare(right.name)
  })

const createCastGroups = (
  groups: Array<{
    key: string
    title: string
    cast: CastMember[]
  }>,
): CastGroup[] =>
  groups
    .map((group) => ({
      ...group,
      cast: sortCastMembers(group.cast),
    }))
    .filter((group) => group.cast.length > 0)

const withCastMetrics = (
  cast: CastMember[],
  options: {
    seasonAppearanceMap?: Map<string, Set<number>>
    episodeAppearanceMap?: Map<string, Set<number>>
    totalEpisodeCounts?: Map<string, number>
    averageRuntimeMinutes?: number | null
  } = {},
) =>
  cast.map((member) => ({
    ...member,
    seasonCount: options.seasonAppearanceMap?.get(member.id)?.size,
    localEpisodeCount: options.episodeAppearanceMap?.get(member.id)?.size,
    totalEpisodeCount: options.totalEpisodeCounts?.get(member.id),
    estimatedScreenMinutes:
      options.averageRuntimeMinutes && options.averageRuntimeMinutes > 0
        ? (
            options.totalEpisodeCounts?.get(member.id) ??
            options.episodeAppearanceMap?.get(member.id)?.size ??
            options.seasonAppearanceMap?.get(member.id)?.size ??
            0
          ) * options.averageRuntimeMinutes
        : undefined,
  }))

const buildSeriesCastGroups = (
  cast: CastMember[],
  recurringIds: Set<string>,
): CastGroup[] => {
  const recurring = cast.filter((member) => recurringIds.has(member.id))

  return createCastGroups([
    {
      key: 'seriesRecurring',
      title: getCastGroupTitle('recurring'),
      cast: recurring,
    },
  ])
}

const buildSeasonCastGroups = (
  cast: CastMember[],
  recurringIds: Set<string>,
  seasonCoreIds: Set<string>,
): CastGroup[] => {
  const recurring = cast.filter(
    (member) => recurringIds.has(member.id) || (member.seasonCount ?? 0) > 1,
  )
  const seasonOnly = cast.filter(
    (member) =>
      !recurring.some((recurringMember) => recurringMember.id === member.id) &&
      (seasonCoreIds.has(member.id) || (member.localEpisodeCount ?? 0) > 1),
  )
  return createCastGroups([
    {
      key: 'seasonRecurring',
      title: getCastGroupTitle('recurring'),
      cast: recurring,
    },
    {
      key: 'seasonExclusive',
      title: getCastGroupTitle('seasonOnly'),
      cast: seasonOnly,
    },
  ])
}

const buildEpisodeCastGroups = (
  cast: CastMember[],
  recurringIds: Set<string>,
  seasonCoreIds: Set<string>,
): CastGroup[] => {
  return createCastGroups([
    {
      key: 'episodeCast',
      title: getCastGroupTitle('episode'),
      cast: cast.filter(
        (member) =>
          recurringIds.has(member.id) ||
          seasonCoreIds.has(member.id) ||
          (member.localEpisodeCount ?? 0) >= 1,
      ),
    },
  ])
}

const fetchJson = async <TResponse>(input: string) => {
  const response = await fetch(input, {
    headers: {
      'Accept-Language': getExternalContentLanguageHeader(),
    },
  })

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  return (await response.json()) as TResponse
}

const getTmdbApiKey = () => {
  const key = import.meta.env.VITE_TMDB_API_KEY?.trim()

  if (!key) {
    throw new Error('TMDB API key is missing')
  }

  return key
}

const getRawgApiKey = () => {
  const key = import.meta.env.VITE_RAWG_API_KEY?.trim()

  if (!key) {
    throw new Error('RAWG API key is missing')
  }

  return key
}

const getOptionalOmdbApiKey = () => import.meta.env.VITE_OMDB_API_KEY?.trim() ?? ''

const parseOmdbValue = (value: string | undefined, source: string): ExternalRating | null => {
  if (!value || value === 'N/A') {
    return null
  }

  if (source === 'Internet Movie Database') {
    const parsed = Number(value.split('/')[0])
    return Number.isFinite(parsed) ? { source: 'IMDb', value: parsed, scale: 10 } : null
  }

  if (source === 'Rotten Tomatoes') {
    const parsed = Number(value.replace('%', ''))
    return Number.isFinite(parsed)
      ? { source: 'Rotten Tomatoes', value: parsed, scale: 100 }
      : null
  }

  return null
}

const fetchOmdbRatings = async (imdbId: string | null | undefined) => {
  const apiKey = getOptionalOmdbApiKey()

  if (!apiKey || !imdbId) {
    return [] as ExternalRating[]
  }

  const url = new URL(OMDB_BASE_URL)
  url.searchParams.set('apikey', apiKey)
  url.searchParams.set('i', imdbId)
  url.searchParams.set('tomatoes', 'true')

  try {
    const response = await fetchJson<OmdbResponse>(url.toString())
    if (response.Response === 'False') {
      return []
    }

    return (response.Ratings ?? [])
      .map((rating) => parseOmdbValue(rating.Value, rating.Source))
      .filter((rating): rating is ExternalRating => rating !== null)
      .filter((rating) => rating.source === 'Rotten Tomatoes')
  } catch {
    return []
  }
}

const fetchTmdbSection = async (sectionKey: typeof TMDB_SECTION_KEYS[number]) => {
  const apiKey = getTmdbApiKey()
  const config = HOME_SECTION_CONFIG[sectionKey]
  const url = new URL(`${TMDB_BASE_URL}${config.endpoint}`)
  url.searchParams.set('api_key', apiKey)
  url.searchParams.set('language', getTmdbLanguage())
  url.searchParams.set('page', '1')

  if (config.mediaType === 'movie') {
    const response = await fetchJson<TmdbListResponse<TmdbMovie>>(url.toString())

    return {
      key: config.key,
      items: response.results.slice(0, HOME_SECTION_LIMIT).map(mapTmdbMovie),
    } satisfies HomeMediaSection
  }

  const response = await fetchJson<TmdbListResponse<TmdbTv>>(url.toString())

  return {
    key: config.key,
    items: response.results.slice(0, HOME_SECTION_LIMIT).map(mapTmdbShow),
  } satisfies HomeMediaSection
}

const mapTmdbSearchResult = (result: TmdbSearchResult): HomeMediaItem | null => {
  if (result.media_type === 'person') {
    return null
  }

  const releaseDate =
    result.media_type === 'movie'
      ? result.release_date ?? null
      : result.first_air_date ?? null

  return {
    id: `tmdb-${result.media_type}-${result.id}`,
    sourceId: String(result.id),
    provider: 'tmdb',
    mediaType: result.media_type,
    title: result.title ?? result.name ?? '',
    popularity: result.popularity ?? null,
    year: extractYear(releaseDate),
    releaseDate,
    released: isReleased(releaseDate),
    runtimeMinutes: null,
    rating: result.vote_average || null,
    ratingScale: 10,
    ratingSource: 'IMDb',
    secondaryRatings: [],
    imageUrl: normalizeTmdbImage(result.poster_path, 'w185'),
    description: result.overview,
    platforms: [],
  }
}

const mapTmdbSearchMediaResponse = (
  result: TmdbSearchMediaResponse,
  mediaType: Extract<MediaType, 'movie' | 'tv'>,
): HomeMediaItem | null => {
  const releaseDate = mediaType === 'movie' ? result.release_date ?? null : result.first_air_date ?? null

  return {
    id: `tmdb-${mediaType}-${result.id}`,
    sourceId: String(result.id),
    provider: 'tmdb',
    mediaType,
    title: result.title ?? result.name ?? '',
    popularity: result.popularity ?? null,
    year: extractYear(releaseDate),
    releaseDate,
    released: isReleased(releaseDate),
    runtimeMinutes: null,
    rating: result.vote_average || null,
    ratingScale: 10,
    ratingSource: 'IMDb',
    secondaryRatings: [],
    imageUrl: normalizeTmdbImage(result.poster_path, 'w185'),
    description: result.overview,
    platforms: [],
  }
}

const mapTmdbActorSearchResult = (result: TmdbSearchResult): SearchActorItem | null => {
  const isPersonResult =
    result.media_type === 'person' ||
    Boolean(result.known_for_department) ||
    Boolean(result.name && !result.title)

  if (!isPersonResult) {
    return null
  }

  return {
    id: `tmdb-person-${result.id}`,
    sourceId: String(result.id),
    provider: 'tmdb',
    name: result.name ?? '',
    popularity: result.popularity ?? null,
    imageUrl: normalizeTmdbImage(result.profile_path ?? null, 'w185'),
    knownForDepartment: localizeKnownForDepartment(result.known_for_department),
  }
}

const mapTmdbDirectSearchResult = (
  result: TmdbSearchMediaResponse,
  mediaType: 'movie' | 'tv',
): HomeMediaItem => {
  const releaseDate = mediaType === 'movie' ? result.release_date ?? null : result.first_air_date ?? null

  return {
    id: `tmdb-${mediaType}-${result.id}`,
    sourceId: String(result.id),
    provider: 'tmdb',
    mediaType,
    title: result.title ?? result.name ?? '',
    popularity: result.popularity ?? null,
    year: extractYear(releaseDate),
    releaseDate,
    released: isReleased(releaseDate),
    runtimeMinutes: null,
    rating: result.vote_average || null,
    ratingScale: 10,
    ratingSource: 'IMDb',
    secondaryRatings: [],
    imageUrl: normalizeTmdbImage(result.poster_path, 'w185'),
    description: result.overview,
    platforms: [],
  }
}

const fetchRawgSection = async () => {
  const apiKey = getRawgApiKey()
  const url = new URL(`${RAWG_BASE_URL}${HOME_SECTION_CONFIG.games.endpoint}`)
  url.searchParams.set('key', apiKey)
  url.searchParams.set('page_size', String(HOME_SECTION_LIMIT))
  url.searchParams.set('ordering', '-added')

  const response = await fetchJson<{ results: RawgGame[] }>(url.toString())

  return {
    key: 'games',
    items: response.results.map(mapRawgGame),
  } satisfies HomeMediaSection
}

export const getAvailableHomeSections = () =>
  (['movies', 'shows', 'games'] as HomeSectionKey[]).filter((key) => {
    if (TMDB_SECTION_KEYS.includes(key)) {
      return Boolean(import.meta.env.VITE_TMDB_API_KEY?.trim())
    }

    return Boolean(import.meta.env.VITE_RAWG_API_KEY?.trim())
  })

export const getMissingProviders = () => {
  const missingProviders: string[] = []

  if (!import.meta.env.VITE_TMDB_API_KEY?.trim()) {
    missingProviders.push('TMDB')
  }

  if (!import.meta.env.VITE_RAWG_API_KEY?.trim()) {
    missingProviders.push('RAWG')
  }

  return missingProviders
}

export const fetchHomeSection = async (sectionKey: HomeSectionKey) => {
  if (TMDB_SECTION_KEYS.includes(sectionKey)) {
    return fetchTmdbSection(sectionKey)
  }

  if (RAWG_SECTION_KEYS.includes(sectionKey)) {
    return fetchRawgSection()
  }

  throw new Error(`Unsupported section: ${sectionKey}`)
}

export const searchCatalog = async (query: string, page = 1): Promise<CatalogSearchResults> => {
  const trimmedQuery = query.trim()
  const genreQuery = parseGenreSearchQuery(trimmedQuery)

  if (genreQuery) {
    return fetchGenreCatalog(genreQuery)
  }

  if (trimmedQuery.length < 3) {
    return { media: [], actors: [] }
  }

  const tmdbApiKey = import.meta.env.VITE_TMDB_API_KEY?.trim()
  const rawgApiKey = import.meta.env.VITE_RAWG_API_KEY?.trim()
  const queryVariants = buildSearchQueryVariants(trimmedQuery)
  const fastQueryVariants = queryVariants.slice(0, Math.min(page === 1 ? 1 : 2, queryVariants.length))
  const fallbackQueryVariants = queryVariants.slice(0, Math.min(2, queryVariants.length))
  const languages = getSearchLanguages(trimmedQuery)
  const fastTmdbLanguages = languages.slice(0, 2)
  const fastPageCount = Math.min(page, 2)
  const fallbackPageCount = Math.min(page, 3)
  const fastRequests: Array<Promise<HomeMediaItem[]>> = []
  const actorRequests: Array<Promise<SearchActorItem[]>> = []

  if (tmdbApiKey) {
    fastRequests.push(
      Promise.allSettled(
        fastQueryVariants.flatMap((queryVariant) =>
          Array.from({ length: fastPageCount }, (_, index) => {
            const buildUrl = (language: string) => {
              const url = new URL(`${TMDB_BASE_URL}/search/multi`)
              url.searchParams.set('api_key', tmdbApiKey)
              url.searchParams.set('language', language)
              url.searchParams.set('query', queryVariant)
              url.searchParams.set('page', String(index + 1))

              return url.toString()
            }

            return Promise.all(
              fastTmdbLanguages.map((language) =>
                fetchJson<TmdbListResponse<TmdbSearchResult>>(buildUrl(language)).then((response) =>
                  response.results
                    .map(mapTmdbSearchResult)
                    .filter((item): item is HomeMediaItem => item !== null),
                ),
              ),
            ).then((pages) => pages.flat())
          }),
        ),
      ).then((pages) =>
        collectSettledItems(pages),
      ),
    )

    actorRequests.push(
      Promise.allSettled(
        fastQueryVariants.flatMap((queryVariant) =>
          Array.from({ length: fastPageCount }, (_, index) => {
            const url = new URL(`${TMDB_BASE_URL}/search/person`)
            url.searchParams.set('api_key', tmdbApiKey)
            url.searchParams.set('language', fastTmdbLanguages[0] ?? languages[0])
            url.searchParams.set('query', queryVariant)
            url.searchParams.set('page', String(index + 1))

            return fetchJson<TmdbListResponse<TmdbSearchResult>>(url.toString()).then((response) =>
              response.results
                .map(mapTmdbActorSearchResult)
                .filter((item): item is SearchActorItem => item !== null),
            )
          }),
        ),
      ).then((pages) =>
        pages
          .filter((result): result is PromiseFulfilledResult<SearchActorItem[]> => result.status === 'fulfilled')
          .flatMap((result) => result.value),
      ),
    )
  }

  if (rawgApiKey) {
    fastRequests.push(
      Promise.allSettled(
        fastQueryVariants.flatMap((queryVariant) =>
          Array.from({ length: fastPageCount }, (_, index) => {
            const url = new URL(`${RAWG_BASE_URL}/games`)
            url.searchParams.set('key', rawgApiKey)
            url.searchParams.set('search', queryVariant)
            url.searchParams.set('page_size', String(page === 1 ? 10 : 20))
            url.searchParams.set('page', String(index + 1))
            url.searchParams.set('ordering', '-rating')

            return fetchJson<{ results: RawgGame[] }>(url.toString()).then((response) =>
              response.results.map(mapRawgGame),
            )
          }),
        ),
      ).then((pages) =>
        collectSettledItems(pages),
      ),
    )
  }

  const fastResults = await Promise.allSettled(fastRequests)
  const fastActorResults = await Promise.allSettled(actorRequests)
  const fastItems = dedupeSearchItems(
    fastResults
      .filter((result): result is PromiseFulfilledResult<HomeMediaItem[]> => result.status === 'fulfilled')
      .flatMap((result) => result.value),
  )
  const fastActors = dedupeActorSearchItems(
    fastActorResults
      .filter((result): result is PromiseFulfilledResult<SearchActorItem[]> => result.status === 'fulfilled')
      .flatMap((result) => result.value),
  )

  if (fastItems.length >= (page === 1 ? 36 : 90)) {
    return {
      media: rankSearchItems(fastItems, page),
      actors: rankActorSearchItems(fastActors, page),
    }
  }

  const fallbackRequests: Array<Promise<HomeMediaItem[]>> = []

  if (tmdbApiKey) {
    fallbackRequests.push(
      Promise.allSettled(
        fallbackQueryVariants.flatMap((queryVariant) =>
          Array.from({ length: fallbackPageCount }, (_, index) => {
            const buildUrl = (endpoint: '/search/tv' | '/search/movie', language: string) => {
              const url = new URL(`${TMDB_BASE_URL}${endpoint}`)
              url.searchParams.set('api_key', tmdbApiKey)
              url.searchParams.set('language', language)
              url.searchParams.set('query', queryVariant)
              url.searchParams.set('page', String(index + 1))
              return url.toString()
            }

            return Promise.all([
              fetchJson<TmdbListResponse<TmdbSearchMediaResponse>>(buildUrl('/search/tv', languages[0])).then(
                (response) => response.results.map((item) => mapTmdbDirectSearchResult(item, 'tv')),
              ),
              fetchJson<TmdbListResponse<TmdbSearchMediaResponse>>(buildUrl('/search/movie', languages[0])).then(
                (response) => response.results.map((item) => mapTmdbDirectSearchResult(item, 'movie')),
              ),
            ]).then((pages) => pages.flat())
          }),
        ),
      ).then((pages) => collectSettledItems(pages)),
    )
  }

  if (fallbackRequests.length === 0) {
    return {
      media: rankSearchItems(fastItems, page),
      actors: rankActorSearchItems(fastActors, page),
    }
  }

  const fallbackResults = await Promise.allSettled(fallbackRequests)
  const combinedItems = dedupeSearchItems([
    ...fastItems,
    ...fallbackResults
      .filter((result): result is PromiseFulfilledResult<HomeMediaItem[]> => result.status === 'fulfilled')
      .flatMap((result) => result.value),
  ])

  return {
    media: rankSearchItems(combinedItems, page),
    actors: rankActorSearchItems(fastActors, page),
  }
}

const toCalendarEntries = (items: HomeMediaItem[], subtitle: string): CalendarEntry[] =>
  items
    .filter((item) => Boolean(item.releaseDate))
    .map((item) => ({
      id: item.id,
      title: item.title,
      subtitle,
      releaseDate: item.releaseDate!,
      imageUrl: item.imageUrl,
      provider: item.provider,
      mediaType: item.mediaType,
      sourceId: item.sourceId,
    }))

export const fetchCalendarEntries = async (month: string) => {
  const [yearString, monthString] = month.split('-')
  const year = Number(yearString)
  const monthIndex = Number(monthString) - 1
  const start = new Date(Date.UTC(year, monthIndex, 1))
  const end = new Date(Date.UTC(year, monthIndex + 1, 0))
  const startDate = start.toISOString().slice(0, 10)
  const endDate = end.toISOString().slice(0, 10)

  const requests: Array<Promise<CalendarEntry[]>> = []
  const tmdbApiKey = import.meta.env.VITE_TMDB_API_KEY?.trim()
  const rawgApiKey = import.meta.env.VITE_RAWG_API_KEY?.trim()

  if (tmdbApiKey) {
    const movieUrl = new URL(`${TMDB_BASE_URL}/discover/movie`)
    movieUrl.searchParams.set('api_key', tmdbApiKey)
    movieUrl.searchParams.set('language', getTmdbLanguage())
    movieUrl.searchParams.set('primary_release_date.gte', startDate)
    movieUrl.searchParams.set('primary_release_date.lte', endDate)
    movieUrl.searchParams.set('sort_by', 'primary_release_date.asc')

    const tvUrl = new URL(`${TMDB_BASE_URL}/discover/tv`)
    tvUrl.searchParams.set('api_key', tmdbApiKey)
    tvUrl.searchParams.set('language', getTmdbLanguage())
    tvUrl.searchParams.set('air_date.gte', startDate)
    tvUrl.searchParams.set('air_date.lte', endDate)
    tvUrl.searchParams.set('sort_by', 'first_air_date.asc')

    requests.push(
      fetchJson<TmdbListResponse<TmdbMovie>>(movieUrl.toString()).then((response) =>
        toCalendarEntries(response.results.map(mapTmdbMovie), 'Movie release'),
      ),
    )
    requests.push(
      fetchJson<TmdbListResponse<TmdbTv>>(tvUrl.toString()).then((response) =>
        toCalendarEntries(response.results.map(mapTmdbShow), 'Show release'),
      ),
    )
  }

  if (rawgApiKey) {
    const rawgUrl = new URL(`${RAWG_BASE_URL}/games`)
    rawgUrl.searchParams.set('key', rawgApiKey)
    rawgUrl.searchParams.set('dates', `${startDate},${endDate}`)
    rawgUrl.searchParams.set('ordering', 'released')
    rawgUrl.searchParams.set('page_size', '20')

    requests.push(
      fetchJson<{ results: RawgGame[] }>(rawgUrl.toString()).then((response) =>
        toCalendarEntries(response.results.map(mapRawgGame), 'Game release'),
      ),
    )
  }

  const results = await Promise.all(requests)

  return results.flat().sort((left, right) => left.releaseDate.localeCompare(right.releaseDate))
}

const fetchTrendingTmdb = async (window: 'day' | 'week') => {
  const apiKey = getTmdbApiKey()
  const url = new URL(`${TMDB_BASE_URL}/trending/all/${window}`)
  url.searchParams.set('api_key', apiKey)
  url.searchParams.set('language', getTmdbLanguage())

  const response = await fetchJson<TmdbListResponse<TmdbSearchResult>>(url.toString())

  return response.results
    .map(mapTmdbSearchResult)
    .filter((item): item is HomeMediaItem => item !== null)
}

const fetchMonthlyTrending = async () => {
  const apiKey = getTmdbApiKey()
  const today = new Date()
  const monthAgo = new Date(today)
  monthAgo.setUTCDate(today.getUTCDate() - 30)
  const todayString = today.toISOString().slice(0, 10)
  const monthAgoString = monthAgo.toISOString().slice(0, 10)

  const movieUrl = new URL(`${TMDB_BASE_URL}/discover/movie`)
  movieUrl.searchParams.set('api_key', apiKey)
  movieUrl.searchParams.set('language', getTmdbLanguage())
  movieUrl.searchParams.set('primary_release_date.gte', monthAgoString)
  movieUrl.searchParams.set('primary_release_date.lte', todayString)
  movieUrl.searchParams.set('sort_by', 'popularity.desc')

  const tvUrl = new URL(`${TMDB_BASE_URL}/discover/tv`)
  tvUrl.searchParams.set('api_key', apiKey)
  tvUrl.searchParams.set('language', getTmdbLanguage())
  tvUrl.searchParams.set('air_date.gte', monthAgoString)
  tvUrl.searchParams.set('air_date.lte', todayString)
  tvUrl.searchParams.set('sort_by', 'popularity.desc')

  const [movies, tv] = await Promise.all([
    fetchJson<TmdbListResponse<TmdbMovie>>(movieUrl.toString()),
    fetchJson<TmdbListResponse<TmdbTv>>(tvUrl.toString()),
  ])

  return [...movies.results.map(mapTmdbMovie), ...tv.results.map(mapTmdbShow)]
}

export const fetchExploreItems = async (
  tab: ExploreTabKey,
  favourites: HomeMediaItem[] = [],
  favouriteActorIds: string[] = [],
  vibeOptions?: ExploreVibeOptions,
): Promise<HomeMediaItem[]> => {
  const buildFavouriteActorTitleSet = async (actorIds: string[]) => {
    if (actorIds.length === 0 || !import.meta.env.VITE_TMDB_API_KEY?.trim()) {
      return new Set<string>()
    }

    const apiKey = getTmdbApiKey()
    const credits = await Promise.allSettled(
      actorIds.slice(0, 8).map(async (actorId) => {
        const creditsUrl = new URL(`${TMDB_BASE_URL}/person/${actorId}/combined_credits`)
        creditsUrl.searchParams.set('api_key', apiKey)
        creditsUrl.searchParams.set('language', getTmdbLanguage())

        const response = await fetchJson<TmdbCombinedCredits>(creditsUrl.toString())
        return response.cast
          .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
          .map((item) => normalizeUniverseTitle(item.title ?? item.name ?? ''))
      }),
    )

    return new Set(
      credits
        .filter((result): result is PromiseFulfilledResult<string[]> => result.status === 'fulfilled')
        .flatMap((result) => result.value)
        .filter(Boolean),
    )
  }

  const rankItems = async (items: HomeMediaItem[]) => {
    const actorTitleSet = await buildFavouriteActorTitleSet(favouriteActorIds)
    const seedTypeWeights = favourites.reduce<Record<MediaType, number>>(
      (accumulator, item) => {
        accumulator[item.mediaType] += 1
        return accumulator
      },
      { movie: 0, tv: 0, game: 0 },
    )
    const seedKeywords = favourites
      .flatMap((item) => `${item.title} ${item.description}`.toLowerCase().split(/[^a-z0-9]+/))
      .filter((word) => word.length >= 5)
      .slice(0, 80)
    const queryKeywords = (vibeOptions?.query ?? '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length >= 3)
    const moodKeywordMap: Record<ExploreVibeOptions['mood'], string[]> = {
      comfort: ['heart', 'family', 'friend', 'warm', 'cozy', 'home', 'hope'],
      fun: ['fun', 'party', 'laugh', 'comedy', 'wild', 'chaos', 'music'],
      dark: ['dark', 'crime', 'killer', 'war', 'death', 'survival', 'horror'],
      mindBending: ['mystery', 'future', 'mind', 'dream', 'time', 'parallel', 'twist'],
      romantic: ['love', 'romance', 'affair', 'kiss', 'heart'],
      adventure: ['quest', 'adventure', 'journey', 'legend', 'kingdom', 'battle', 'world'],
      adrenaline: ['speed', 'fight', 'racing', 'combat', 'explosion', 'action'],
    }
    const seasonKeywordMap: Record<ExploreVibeOptions['season'], string[]> = {
      spring: ['rebirth', 'garden', 'coming', 'love', 'hope'],
      summer: ['beach', 'vacation', 'sun', 'road', 'party'],
      autumn: ['school', 'mystery', 'rain', 'harvest', 'fog'],
      winter: ['snow', 'winter', 'holiday', 'ice', 'cold'],
    }

    return items
      .filter((item) => item.released)
      .filter((item) => !favourites.some((favourite) => favourite.id === item.id))
      .filter((item) => {
        if (!vibeOptions) {
          return true
        }

        if (vibeOptions.format === 'movie') return item.mediaType === 'movie'
        if (vibeOptions.format === 'series') return item.mediaType === 'tv'
        if (vibeOptions.format === 'game') return item.mediaType === 'game'
        if (vibeOptions.commitment === 'feature' || vibeOptions.commitment === 'doubleFeature') return item.mediaType === 'movie'
        if (vibeOptions.commitment === 'binge') return item.mediaType === 'tv'
        if (vibeOptions.commitment === 'longPlay') return item.mediaType === 'game'

        return true
      })
      .map((item) => {
        const haystack = `${item.title} ${item.description}`.toLowerCase()
        let score = getSearchPriorityScore(item) * 0.015

        score += seedTypeWeights[item.mediaType] * 10

        if (actorTitleSet.has(normalizeUniverseTitle(item.title))) {
          score += 42
        }

        if (vibeOptions) {
          if (vibeOptions.format === 'movie' && item.mediaType === 'movie') score += 36
          if (vibeOptions.format === 'series' && item.mediaType === 'tv') score += 36
          if (vibeOptions.format === 'game' && item.mediaType === 'game') score += 36

          if (vibeOptions.commitment === 'feature' && item.mediaType === 'movie') score += 16
          if (vibeOptions.commitment === 'doubleFeature' && item.mediaType === 'movie') score += 14
          if (vibeOptions.commitment === 'binge' && item.mediaType === 'tv') score += 18
          if (vibeOptions.commitment === 'longPlay' && item.mediaType === 'game') score += 18
          if (vibeOptions.commitment === 'quick' && item.mediaType !== 'game') score += 10

          if (vibeOptions.timeOfDay === 'sunrise' && item.mediaType === 'movie') score += 3
          if (vibeOptions.timeOfDay === 'lateNight' && item.mediaType !== 'game') score += 4
          if (vibeOptions.timeOfDay === 'daylight' && item.mediaType === 'movie') score += 4
          if (vibeOptions.timeOfDay === 'goldenHour' && item.mediaType !== 'game') score += 4
          if (vibeOptions.timeOfDay === 'primeTime' && item.mediaType === 'tv') score += 5

          if (vibeOptions.energy === 'gentle' && item.mediaType !== 'game') score += 4
          if (vibeOptions.energy === 'focused' && item.mediaType === 'game') score += 5
          if (vibeOptions.energy === 'intense' && (item.mediaType === 'game' || item.mediaType === 'tv')) score += 6

          for (const keyword of moodKeywordMap[vibeOptions.mood]) {
            if (haystack.includes(keyword)) score += 7
          }

          for (const keyword of seasonKeywordMap[vibeOptions.season]) {
            if (haystack.includes(keyword)) score += 5
          }

          for (const keyword of queryKeywords) {
            if (haystack.includes(keyword)) score += 12
          }
        }

        for (const keyword of seedKeywords) {
          if (haystack.includes(keyword)) score += 1.2
        }

        return { item, score }
      })
      .sort((left, right) => right.score - left.score)
      .map(({ item }) => item)
      .slice(0, 30)
  }

  switch (tab) {
    case 'mostPopular': {
      const sections = await Promise.all(
        getAvailableHomeSections().map((sectionKey) => fetchHomeSection(sectionKey)),
      )

      return rankItems(sections.flatMap((section) => section.items))
    }
    case 'trendingToday':
      return rankItems(await fetchTrendingTmdb('day'))
    case 'trendingThisWeek':
      return rankItems(await fetchTrendingTmdb('week'))
    case 'trendingThisMonth':
      return rankItems(await fetchMonthlyTrending())
    case 'youMightLike': {
      const favouriteTypes = new Set(favourites.map((item) => item.mediaType))
      const [popular, weekly, monthly] = await Promise.all([
        fetchExploreItems('mostPopular'),
        fetchExploreItems('trendingThisWeek'),
        fetchExploreItems('trendingThisMonth'),
      ])
      const candidates = [...popular, ...weekly, ...monthly].reduce<Record<string, HomeMediaItem>>(
        (accumulator, item) => {
          accumulator[item.id] = accumulator[item.id] ?? item
          return accumulator
        },
        {},
      )

      return rankItems(
        Object.values(candidates)
          .filter((item: HomeMediaItem) => favouriteTypes.size === 0 || favouriteTypes.has(item.mediaType))
          .filter((item: HomeMediaItem) => !favourites.some((favourite) => favourite.id === item.id)),
      )
    }
    default:
      return []
  }
}

const toRuntimeLabel = (minutes: number | null | undefined) => {
  return formatRuntimeDuration(minutes, i18n.t.bind(i18n))
}

export const fetchMediaDetails = async (
  provider: CatalogProvider,
  mediaType: MediaType,
  sourceId: string,
): Promise<MediaDetails> => {
  if (provider === 'tmdb') {
    const apiKey = getTmdbApiKey()
    const endpoint = mediaType === 'movie' ? `/movie/${sourceId}` : `/tv/${sourceId}`
    const url = new URL(`${TMDB_BASE_URL}${endpoint}`)
    url.searchParams.set('api_key', apiKey)
    url.searchParams.set('language', getTmdbLanguage())
    url.searchParams.set(
      'append_to_response',
      mediaType === 'movie'
        ? 'credits,external_ids,videos'
        : 'credits,aggregate_credits,external_ids,recommendations,similar,videos',
    )

    if (mediaType === 'movie') {
      const movie = await fetchJson<TmdbMovieDetailsResponse>(url.toString())
      const trailerSources = resolveTrailerSources(movie.videos)
      const secondaryRatings = await fetchOmdbRatings(movie.external_ids?.imdb_id)
      const cast = movie.credits?.cast?.map(mapTmdbCast) ?? []
      const castSignals = await fetchCastSignals(apiKey, cast)
      const watchLink = resolveWatchLink(movie.production_companies?.[0]?.name)
      const curatedUniverse = getCuratedUniverseForTitle(movie.title)
      const collection = movie.belongs_to_collection?.id
        ? await fetchJson<TmdbCollectionDetails>(
            `${TMDB_BASE_URL}/collection/${movie.belongs_to_collection.id}?api_key=${apiKey}&language=${encodeURIComponent(getTmdbLanguage())}`,
          ).catch(() => null)
        : null
      const collectionItems = dedupeHomeItems(
        (collection?.parts ?? [])
          .sort((left, right) => (left.release_date ?? '').localeCompare(right.release_date ?? ''))
          .filter((item) => String(item.id) !== sourceId)
          .map(mapTmdbMovie),
      )
      const curatedUniverseItems = curatedUniverse
        ? await fetchCuratedUniverseItems(curatedUniverse, {
            provider,
            mediaType,
            sourceId,
          })
        : []
      const dynamicUniverseItems = await fetchDynamicUniverseItems(movie.title, {
        provider,
        mediaType,
        sourceId,
      })
      const resolvedRelatedItems =
        dynamicUniverseItems.length > 0 || curatedUniverseItems.length > 0
          ? dedupeHomeItems([...dynamicUniverseItems, ...curatedUniverseItems]).slice(0, 24)
          : hasClearCollectionRelationship(movie.title, collection?.name, collectionItems)
            ? collectionItems.slice(0, 18)
            : []

      return {
        provider,
        mediaType,
        sourceId,
        title: movie.title,
        tagline: movie.tagline ?? '',
        description: movie.overview,
        imageUrl: normalizeTmdbImage(movie.poster_path, 'w500'),
        backdropUrl: normalizeTmdbImage(movie.backdrop_path, 'w780'),
        year: extractYear(movie.release_date),
        releaseDate: movie.release_date || null,
        released: isReleased(movie.release_date),
        runtimeMinutes: movie.runtime ?? null,
        rating: movie.vote_average || null,
        ratingScale: 10,
        ratingSource: 'IMDb',
        secondaryRatings,
        genres: movie.genres?.map((genre) => genre.name) ?? [],
        status: localizeMediaStatus(movie.status),
        runtime: toRuntimeLabel(movie.runtime),
        platforms: [],
        seasons: [],
        developerName: null,
        developerIconUrl: null,
        watchLink,
        watchLabel: movie.production_companies?.[0]?.name ?? null,
        trailerUrl: trailerSources[0]?.embedUrl ?? null,
        trailerSources,
        cast: castSignals.cast,
        castGroups: createCastGroups([
          {
            key: 'movieCast',
            title: getCastGroupTitle('movie'),
            cast: castSignals.cast,
          },
        ]),
        warnings: buildMediaWarnings({
          title: movie.title,
          tagline: movie.tagline,
          description: movie.overview,
          russianActorCount: castSignals.russianActorCount,
          russianProduction: hasRussianProductionSignal(movie.original_language, [
            ...(movie.production_countries?.map((country) => country.name) ?? []),
            ...(movie.production_countries?.map((country) => country.iso_3166_1) ?? []),
            ...(movie.production_companies?.map((company) => company.origin_country) ?? []),
          ]),
        }),
        highlights: buildMediaHighlights({
          title: movie.title,
          tagline: movie.tagline,
          description: movie.overview,
          ukrainianActorCount: castSignals.ukrainianActorCount,
        }),
        metadata: [
          ...(movie.production_companies?.[0]?.name
            ? [
                {
                  labelKey: 'studio',
                  value: movie.production_companies.map((company) => company.name).join(', '),
                  logos: buildMetadataLogos(movie.production_companies, watchLink),
                },
              ]
            : []),
          ...(movie.status ? [{ labelKey: 'status', value: localizeMediaStatus(movie.status) ?? movie.status }] : []),
          ...(toRuntimeLabel(movie.runtime)
            ? [{ labelKey: 'runtime', value: toRuntimeLabel(movie.runtime)! }]
            : []),
        ],
        relatedTitles:
          resolvedRelatedItems.length > 0
            ? {
                title: curatedUniverse?.title ?? collection?.name ?? i18n.t('details.relatedTitlesFallback'),
                items: resolvedRelatedItems,
              }
            : null,
      }
    }

    const show = await fetchJson<TmdbTvDetailsResponse>(url.toString())
    const trailerSources = resolveTrailerSources(show.videos)
    const secondaryRatings = await fetchOmdbRatings(show.external_ids?.imdb_id)
    const episodeRuntime = show.episode_run_time?.[0] ?? null
    const relevantSeasons = (show.seasons ?? []).filter((season) => season.season_number > 0)
    const seasonCredits = await Promise.all(
      relevantSeasons
        .map(async (season) => {
          const seasonCreditsUrl = new URL(`${TMDB_BASE_URL}/tv/${sourceId}/season/${season.season_number}/credits`)
          seasonCreditsUrl.searchParams.set('api_key', apiKey)
          seasonCreditsUrl.searchParams.set('language', getTmdbLanguage())

          const credits = await fetchJson<TmdbCreditsResponse>(seasonCreditsUrl.toString()).catch(() => ({ cast: [] }))
          return {
            seasonNumber: season.season_number,
            cast: dedupeCastMembers(credits.cast.map(mapTmdbCast)),
          }
        }),
    )
    const recurringIds = new Set((show.credits?.cast ?? []).map((member) => String(member.id)))
    const totalEpisodeCounts = new Map(
      (show.aggregate_credits?.cast ?? []).map((member) => [
        String(member.id),
        (member.roles ?? []).reduce((sum, role) => sum + (role.episode_count ?? 0), 0),
      ]),
    )
    const seasonAppearanceMap = buildSeasonAppearanceMap(seasonCredits)
    const cast = withCastMetrics(
      dedupeCastMembers([
      ...(show.aggregate_credits?.cast?.map(mapTmdbAggregateCast) ?? []),
      ...(show.credits?.cast?.map(mapTmdbCast) ?? []),
      ]),
      {
        seasonAppearanceMap,
        totalEpisodeCounts,
        averageRuntimeMinutes: episodeRuntime,
      },
    )
    const castSignals = await fetchCastSignals(apiKey, cast)
    const watchLink = resolveWatchLink(show.networks?.[0]?.name)
    const curatedUniverse = getCuratedUniverseForTitle(show.name)
    const curatedUniverseItems = curatedUniverse
      ? await fetchCuratedUniverseItems(curatedUniverse, {
          provider,
          mediaType,
          sourceId,
        })
      : []
    const seasonRatingsByNumber = await Promise.all(
      relevantSeasons.map(async (season) => {
        const seasonDetails = await fetchSeasonDetails(provider, 'tv', sourceId, season.season_number).catch(
          () => null,
        )

        return [
          season.season_number,
          seasonDetails
            ? {
                rating: seasonDetails.rating,
                ratingScale: seasonDetails.ratingScale,
                ratingSource: seasonDetails.ratingSource,
                secondaryRatings: seasonDetails.secondaryRatings,
              }
            : null,
        ] as const
      }),
    ).then((entries) => new Map(entries))
    return {
      provider,
      mediaType,
      sourceId,
      title: show.name,
      tagline: show.tagline ?? '',
      description: show.overview,
        imageUrl: normalizeTmdbImage(show.poster_path, 'w500'),
        backdropUrl: normalizeTmdbImage(show.backdrop_path, 'w780'),
      year: extractYear(show.first_air_date),
      releaseDate: show.first_air_date || null,
      released: isReleased(show.first_air_date),
      runtimeMinutes: episodeRuntime,
      rating: show.vote_average || null,
      ratingScale: 10,
      ratingSource: 'IMDb',
      secondaryRatings,
      genres: show.genres?.map((genre) => genre.name) ?? [],
      status: localizeMediaStatus(show.status),
      runtime: toRuntimeLabel(episodeRuntime),
      platforms: [],
      seasons:
        show.seasons
          ?.map((season) => ({
            ...mapTmdbSeasonSummary(season),
            fallbackImageUrl: normalizeTmdbImage(show.poster_path, 'w342'),
            ...(seasonRatingsByNumber.get(season.season_number) ?? {}),
          }))
          .sort((left, right) => {
            if (left.isSpecial === right.isSpecial) {
              return left.seasonNumber - right.seasonNumber
            }

            return left.isSpecial ? 1 : -1
          }) ?? [],
      developerName: null,
      developerIconUrl: show.networks?.[0]?.logo_path
        ? normalizeTmdbImage(show.networks[0].logo_path, 'w185')
        : null,
      watchLink,
      watchLabel: show.networks?.[0]?.name ?? null,
      trailerUrl: trailerSources[0]?.embedUrl ?? null,
      trailerSources,
      cast: castSignals.cast,
      castGroups: buildSeriesCastGroups(castSignals.cast, recurringIds),
      warnings: buildMediaWarnings({
        title: show.name,
        tagline: show.tagline,
        description: show.overview,
        russianActorCount: castSignals.russianActorCount,
        russianProduction: hasRussianProductionSignal(show.original_language, [
          ...(show.origin_country ?? []),
        ]),
      }),
      highlights: buildMediaHighlights({
        title: show.name,
        tagline: show.tagline,
        description: show.overview,
        ukrainianActorCount: castSignals.ukrainianActorCount,
      }),
      metadata: [
        ...(show.networks?.[0]?.name
          ? [
              {
                labelKey: 'network',
                value: show.networks.map((network) => network.name).join(', '),
                logos: buildMetadataLogos(show.networks, watchLink),
              },
            ]
          : []),
        ...(show.status ? [{ labelKey: 'status', value: localizeMediaStatus(show.status) ?? show.status }] : []),
        ...(show.number_of_seasons
          ? [{ labelKey: 'seasons', value: toSeasonCountLabel(show.number_of_seasons) ?? String(show.number_of_seasons) }]
          : []),
        ...(toRuntimeLabel(episodeRuntime)
          ? [{ labelKey: 'episodeRuntime', value: toRuntimeLabel(episodeRuntime)! }]
          : []),
      ],
      relatedTitles:
        curatedUniverse && curatedUniverseItems.length > 0
          ? {
              title: curatedUniverse.title,
              items: curatedUniverseItems.slice(0, 24),
            }
          : null,
    }
  }

  const apiKey = getRawgApiKey()
  const url = new URL(`${RAWG_BASE_URL}/games/${sourceId}`)
  url.searchParams.set('key', apiKey)

  const game = await fetchJson<RawgGame>(url.toString())
  const curatedUniverse = getCuratedUniverseForTitle(game.name)
  const curatedUniverseItems = curatedUniverse
    ? await fetchCuratedUniverseItems(curatedUniverse, {
        provider,
        mediaType,
        sourceId,
      })
    : []
  const gamePlaytimeLabel = game.playtime
    ? formatRuntimeDuration(game.playtime * 60, i18n.t.bind(i18n))
    : null

  return {
    provider,
    mediaType,
    sourceId,
    title: game.name,
    tagline: '',
    description: game.description_raw ?? '',
    imageUrl: game.background_image,
    backdropUrl: game.background_image,
    year: extractYear(game.released),
    releaseDate: game.released,
    released: isReleased(game.released),
    runtimeMinutes: game.playtime ? game.playtime * 60 : null,
    rating: game.rating || game.metacritic || null,
    ratingScale: 5,
    ratingSource: 'RAWG',
    secondaryRatings: [],
    genres: game.genres?.map((genre) => genre.name) ?? [],
    status: null,
    runtime: gamePlaytimeLabel,
    platforms: normalizeGamePlatforms(game),
    seasons: [],
    developerName: game.developers?.[0]?.name ?? null,
    developerIconUrl: null,
    watchLink: null,
    watchLabel: game.developers?.[0]?.name ?? null,
    trailerUrl: null,
    trailerSources: [],
    cast: [],
    warnings: buildMediaWarnings({
      title: game.name,
      description: game.description_raw,
      russianActorCount: 0,
    }),
    highlights: buildMediaHighlights({
      title: game.name,
      description: game.description_raw,
      ukrainianActorCount: 0,
    }),
    metadata: [
      ...(game.developers?.[0]?.name
        ? [{ labelKey: 'developer', value: game.developers[0].name }]
        : []),
      ...(normalizeGamePlatforms(game).length > 0
        ? [{ labelKey: 'platforms', value: normalizeGamePlatforms(game).join(', ') }]
        : []),
      ...(gamePlaytimeLabel
        ? [{ labelKey: 'avgPlaytime', value: gamePlaytimeLabel }]
        : []),
      ...(game.metacritic ? [{ labelKey: 'metacritic', value: String(game.metacritic) }] : []),
    ],
    relatedTitles:
      curatedUniverse && curatedUniverseItems.length > 0
        ? {
            title: curatedUniverse.title,
            items: curatedUniverseItems.slice(0, 24),
          }
        : null,
  }
}

export const fetchMediaShellDetails = async (
  provider: CatalogProvider,
  mediaType: MediaType,
  sourceId: string,
): Promise<MediaDetails> => {
  if (provider === 'tmdb') {
    const apiKey = getTmdbApiKey()
    const endpoint = mediaType === 'movie' ? `/movie/${sourceId}` : `/tv/${sourceId}`
    const url = new URL(`${TMDB_BASE_URL}${endpoint}`)
    url.searchParams.set('api_key', apiKey)
    url.searchParams.set('language', getTmdbLanguage())
    url.searchParams.set('append_to_response', 'external_ids')

    if (mediaType === 'movie') {
      const movie = await fetchJson<TmdbMovieDetailsResponse>(url.toString())
      const secondaryRatings = await fetchOmdbRatings(movie.external_ids?.imdb_id)
      const watchLink = resolveWatchLink(movie.production_companies?.[0]?.name)

      return {
        provider,
        mediaType,
        sourceId,
        title: movie.title,
        tagline: movie.tagline ?? '',
        description: movie.overview,
        imageUrl: normalizeTmdbImage(movie.poster_path, 'w500'),
        backdropUrl: normalizeTmdbImage(movie.backdrop_path, 'w780'),
        year: extractYear(movie.release_date),
        releaseDate: movie.release_date || null,
        released: isReleased(movie.release_date),
        runtimeMinutes: movie.runtime ?? null,
        rating: movie.vote_average || null,
        ratingScale: 10,
        ratingSource: 'IMDb',
        secondaryRatings,
        genres: movie.genres?.map((genre) => genre.name) ?? [],
        status: movie.status ?? null,
        runtime: toRuntimeLabel(movie.runtime),
        platforms: [],
        seasons: [],
        developerName: null,
        developerIconUrl: null,
        watchLink,
        watchLabel: movie.production_companies?.[0]?.name ?? null,
        trailerUrl: null,
        trailerSources: [],
        cast: [],
        castGroups: [],
        warnings: [],
        highlights: [],
        metadata: [
          ...(movie.production_companies?.[0]?.name
            ? [
                {
                  labelKey: 'studio',
                  value: movie.production_companies.map((company) => company.name).join(', '),
                  logos: buildMetadataLogos(movie.production_companies, watchLink),
                },
              ]
            : []),
          ...(movie.status ? [{ labelKey: 'status', value: localizeMediaStatus(movie.status) ?? movie.status }] : []),
          ...(toRuntimeLabel(movie.runtime)
            ? [{ labelKey: 'runtime', value: toRuntimeLabel(movie.runtime)! }]
            : []),
        ],
        relatedTitles: null,
      }
    }

    const show = await fetchJson<TmdbTvDetailsResponse>(url.toString())
    const secondaryRatings = await fetchOmdbRatings(show.external_ids?.imdb_id)
    const episodeRuntime = show.episode_run_time?.[0] ?? null
    const watchLink = resolveWatchLink(show.networks?.[0]?.name)

    return {
      provider,
      mediaType,
      sourceId,
      title: show.name,
      tagline: show.tagline ?? '',
      description: show.overview,
      imageUrl: normalizeTmdbImage(show.poster_path, 'w500'),
      backdropUrl: normalizeTmdbImage(show.backdrop_path, 'w780'),
      year: extractYear(show.first_air_date),
      releaseDate: show.first_air_date || null,
      released: isReleased(show.first_air_date),
      runtimeMinutes: episodeRuntime,
      rating: show.vote_average || null,
      ratingScale: 10,
      ratingSource: 'IMDb',
      secondaryRatings,
      genres: show.genres?.map((genre) => genre.name) ?? [],
      status: localizeMediaStatus(show.status),
      runtime: toRuntimeLabel(episodeRuntime),
      platforms: [],
      seasons:
        show.seasons
          ?.map((season) => ({
            ...mapTmdbSeasonSummary(season),
            fallbackImageUrl: normalizeTmdbImage(show.poster_path, 'w342'),
            rating: null,
            ratingScale: 10,
            ratingSource: 'IMDb',
            secondaryRatings: [],
          }))
          .sort((left, right) => {
            if (left.isSpecial === right.isSpecial) {
              return left.seasonNumber - right.seasonNumber
            }

            return left.isSpecial ? 1 : -1
          }) ?? [],
      developerName: null,
      developerIconUrl: show.networks?.[0]?.logo_path
        ? normalizeTmdbImage(show.networks[0].logo_path, 'w185')
        : null,
      watchLink,
      watchLabel: show.networks?.[0]?.name ?? null,
      trailerUrl: null,
      trailerSources: [],
      cast: [],
      castGroups: [],
      warnings: [],
      highlights: [],
      metadata: [
        ...(show.networks?.[0]?.name
          ? [
              {
                labelKey: 'network',
                value: show.networks.map((network) => network.name).join(', '),
                logos: buildMetadataLogos(show.networks, watchLink),
              },
            ]
          : []),
        ...(show.status ? [{ labelKey: 'status', value: localizeMediaStatus(show.status) ?? show.status }] : []),
        ...(show.number_of_seasons
          ? [{ labelKey: 'seasons', value: toSeasonCountLabel(show.number_of_seasons) ?? String(show.number_of_seasons) }]
          : []),
        ...(toRuntimeLabel(episodeRuntime)
          ? [{ labelKey: 'episodeRuntime', value: toRuntimeLabel(episodeRuntime)! }]
          : []),
      ],
      relatedTitles: null,
    }
  }

  const apiKey = getRawgApiKey()
  const url = new URL(`${RAWG_BASE_URL}/games/${sourceId}`)
  url.searchParams.set('key', apiKey)

  const game = await fetchJson<RawgGame>(url.toString())

  const gamePlaytimeLabel = game.playtime
    ? formatRuntimeDuration(game.playtime * 60, i18n.t.bind(i18n))
    : null

  return {
    provider,
    mediaType,
    sourceId,
    title: game.name,
    tagline: '',
    description: game.description_raw ?? '',
    imageUrl: game.background_image,
    backdropUrl: game.background_image,
    year: extractYear(game.released),
    releaseDate: game.released,
    released: isReleased(game.released),
    runtimeMinutes: null,
    rating: game.rating || null,
    ratingScale: 5,
    ratingSource: 'RAWG',
    secondaryRatings: game.metacritic ? [{ source: 'Metacritic', value: game.metacritic, scale: 100 }] : [],
    genres: game.genres?.map((genre) => genre.name) ?? [],
    status: null,
    runtime: gamePlaytimeLabel,
    platforms: normalizeGamePlatforms(game),
    seasons: [],
    developerName: game.developers?.[0]?.name ?? null,
    developerIconUrl: null,
    watchLink: null,
    watchLabel: null,
    trailerUrl: null,
    trailerSources: [],
    cast: [],
    castGroups: [],
    warnings: [],
    highlights: [],
    metadata: [
      ...(game.developers?.[0]?.name ? [{ labelKey: 'developer', value: game.developers[0].name }] : []),
      ...(game.released ? [{ labelKey: 'releaseDate', value: game.released }] : []),
    ],
    relatedTitles: null,
  }
}

export const fetchMediaDetailsEnhancements = async (
  provider: CatalogProvider,
  mediaType: MediaType,
  sourceId: string,
): Promise<MediaDetailsEnhancements> => {
  if (provider === 'tmdb') {
    const apiKey = getTmdbApiKey()
    const endpoint = mediaType === 'movie' ? `/movie/${sourceId}` : `/tv/${sourceId}`
    const url = new URL(`${TMDB_BASE_URL}${endpoint}`)
    url.searchParams.set('api_key', apiKey)
    url.searchParams.set('language', getTmdbLanguage())
    url.searchParams.set(
      'append_to_response',
      mediaType === 'movie'
        ? 'credits,external_ids'
        : 'credits,aggregate_credits,external_ids,recommendations,similar',
    )

    if (mediaType === 'movie') {
      const movie = await fetchJson<TmdbMovieDetailsResponse>(url.toString())
      const cast = movie.credits?.cast?.map(mapTmdbCast) ?? []
      const castSignals = await fetchCastSignals(apiKey, cast)
      const curatedUniverse = getCuratedUniverseForTitle(movie.title)
      const collection = movie.belongs_to_collection?.id
        ? await fetchJson<TmdbCollectionDetails>(
            `${TMDB_BASE_URL}/collection/${movie.belongs_to_collection.id}?api_key=${apiKey}&language=${encodeURIComponent(getTmdbLanguage())}`,
          ).catch(() => null)
        : null
      const collectionItems = dedupeHomeItems(
        (collection?.parts ?? [])
          .sort((left, right) => (left.release_date ?? '').localeCompare(right.release_date ?? ''))
          .filter((item) => String(item.id) !== sourceId)
          .map(mapTmdbMovie),
      )
      const curatedUniverseItems = curatedUniverse
        ? await fetchCuratedUniverseItems(curatedUniverse, {
            provider,
            mediaType,
            sourceId,
          })
        : []
      const dynamicUniverseItems = await fetchDynamicUniverseItems(movie.title, {
        provider,
        mediaType,
        sourceId,
      })
      const resolvedRelatedItems =
        dynamicUniverseItems.length > 0 || curatedUniverseItems.length > 0
          ? dedupeHomeItems([...dynamicUniverseItems, ...curatedUniverseItems]).slice(0, 24)
          : hasClearCollectionRelationship(movie.title, collection?.name, collectionItems)
            ? collectionItems.slice(0, 18)
            : []

      return {
        cast: castSignals.cast,
        castGroups: createCastGroups([
          {
            key: 'movieCast',
            title: 'Cast',
            cast: castSignals.cast,
          },
        ]),
        warnings: buildMediaWarnings({
          title: movie.title,
          tagline: movie.tagline,
          description: movie.overview,
          russianActorCount: castSignals.russianActorCount,
          russianProduction: hasRussianProductionSignal(movie.original_language, [
            ...(movie.production_countries?.map((country) => country.name) ?? []),
            ...(movie.production_countries?.map((country) => country.iso_3166_1) ?? []),
            ...(movie.production_companies?.map((company) => company.origin_country) ?? []),
          ]),
        }),
        highlights: buildMediaHighlights({
          title: movie.title,
          tagline: movie.tagline,
          description: movie.overview,
          ukrainianActorCount: castSignals.ukrainianActorCount,
        }),
        relatedTitles:
          resolvedRelatedItems.length > 0
            ? {
                title: curatedUniverse?.title ?? collection?.name ?? i18n.t('details.relatedTitlesFallback'),
                items: resolvedRelatedItems,
              }
            : null,
      }
    }

    const show = await fetchJson<TmdbTvDetailsResponse>(url.toString())
    const episodeRuntime = show.episode_run_time?.[0] ?? null
    const relevantSeasons = (show.seasons ?? []).filter((season) => season.season_number > 0)
    const seasonCredits = await Promise.all(
      relevantSeasons.map(async (season) => {
        const seasonCreditsUrl = new URL(`${TMDB_BASE_URL}/tv/${sourceId}/season/${season.season_number}/credits`)
        seasonCreditsUrl.searchParams.set('api_key', apiKey)
        seasonCreditsUrl.searchParams.set('language', getTmdbLanguage())

        const credits = await fetchJson<TmdbCreditsResponse>(seasonCreditsUrl.toString()).catch(() => ({ cast: [] }))
        return {
          seasonNumber: season.season_number,
          cast: dedupeCastMembers(credits.cast.map(mapTmdbCast)),
        }
      }),
    )
    const recurringIds = new Set((show.credits?.cast ?? []).map((member) => String(member.id)))
    const totalEpisodeCounts = new Map(
      (show.aggregate_credits?.cast ?? []).map((member) => [
        String(member.id),
        (member.roles ?? []).reduce((sum, role) => sum + (role.episode_count ?? 0), 0),
      ]),
    )
    const seasonAppearanceMap = buildSeasonAppearanceMap(seasonCredits)
    const cast = withCastMetrics(
      dedupeCastMembers([
        ...(show.aggregate_credits?.cast?.map(mapTmdbAggregateCast) ?? []),
        ...(show.credits?.cast?.map(mapTmdbCast) ?? []),
      ]),
      {
        seasonAppearanceMap,
        totalEpisodeCounts,
        averageRuntimeMinutes: episodeRuntime,
      },
    )
    const castSignals = await fetchCastSignals(apiKey, cast)
    const curatedUniverse = getCuratedUniverseForTitle(show.name)
    const curatedUniverseItems = curatedUniverse
      ? await fetchCuratedUniverseItems(curatedUniverse, {
          provider,
          mediaType,
          sourceId,
        })
      : []

    return {
      cast: castSignals.cast,
      castGroups: buildSeriesCastGroups(castSignals.cast, recurringIds),
      warnings: buildMediaWarnings({
        title: show.name,
        tagline: show.tagline,
        description: show.overview,
        russianActorCount: castSignals.russianActorCount,
        russianProduction: hasRussianProductionSignal(show.original_language, [
          ...(show.origin_country ?? []),
        ]),
      }),
      highlights: buildMediaHighlights({
        title: show.name,
        tagline: show.tagline,
        description: show.overview,
        ukrainianActorCount: castSignals.ukrainianActorCount,
      }),
      relatedTitles:
        curatedUniverse && curatedUniverseItems.length > 0
          ? {
              title: curatedUniverse.title,
              items: curatedUniverseItems.slice(0, 24),
            }
          : null,
    }
  }

  const apiKey = getRawgApiKey()
  const url = new URL(`${RAWG_BASE_URL}/games/${sourceId}`)
  url.searchParams.set('key', apiKey)

  const game = await fetchJson<RawgGame>(url.toString())
  const curatedUniverse = getCuratedUniverseForTitle(game.name)
  const curatedUniverseItems = curatedUniverse
    ? await fetchCuratedUniverseItems(curatedUniverse, {
        provider,
        mediaType,
        sourceId,
      })
    : []
  return {
    cast: [],
    castGroups: [],
    warnings: [],
    highlights: [],
    relatedTitles:
      curatedUniverse && curatedUniverseItems.length > 0
        ? {
            title: curatedUniverse.title,
            items: curatedUniverseItems.slice(0, 24),
          }
        : null,
  }
}

export const fetchSeasonDetails = async (
  provider: CatalogProvider,
  mediaType: MediaType,
  sourceId: string,
  seasonNumber: number,
): Promise<SeasonDetails> => {
  if (provider !== 'tmdb' || mediaType !== 'tv') {
    throw new Error('Season details are only available for TV titles')
  }

  const apiKey = getTmdbApiKey()
  const showUrl = new URL(`${TMDB_BASE_URL}/tv/${sourceId}`)
  showUrl.searchParams.set('api_key', apiKey)
  showUrl.searchParams.set('language', getTmdbLanguage())
  showUrl.searchParams.set('append_to_response', 'credits')

  const seasonUrl = new URL(`${TMDB_BASE_URL}/tv/${sourceId}/season/${seasonNumber}`)
  seasonUrl.searchParams.set('api_key', apiKey)
  seasonUrl.searchParams.set('language', getTmdbLanguage())
  seasonUrl.searchParams.set('append_to_response', 'credits')

  const [show, season] = await Promise.all([
    fetchJson<TmdbTvDetailsResponse>(showUrl.toString()),
    fetchJson<TmdbSeasonDetailsResponse>(seasonUrl.toString()),
  ])

  const allSeasonCredits = await Promise.all(
    (show.seasons ?? [])
      .filter((seasonItem) => seasonItem.season_number > 0)
      .map(async (seasonItem) => {
        if (seasonItem.season_number === seasonNumber) {
          return {
            seasonNumber: seasonNumber,
            cast: dedupeCastMembers((season.credits?.cast ?? []).map(mapTmdbCast)),
          }
        }

        const creditsUrl = new URL(`${TMDB_BASE_URL}/tv/${sourceId}/season/${seasonItem.season_number}/credits`)
        creditsUrl.searchParams.set('api_key', apiKey)
        creditsUrl.searchParams.set('language', getTmdbLanguage())

        const credits = await fetchJson<TmdbCreditsResponse>(creditsUrl.toString()).catch(() => ({ cast: [] }))

        return {
          seasonNumber: seasonItem.season_number,
          cast: dedupeCastMembers(credits.cast.map(mapTmdbCast)),
        }
      }),
  )
  const recurringIds = new Set((show.credits?.cast ?? []).map((member) => String(member.id)))
  const seasonAppearanceMap = buildSeasonAppearanceMap(allSeasonCredits)

  const episodeCredits = await Promise.all(
    season.episodes.map(async (episode) => {
      const episodeCreditsUrl = new URL(
        `${TMDB_BASE_URL}/tv/${sourceId}/season/${seasonNumber}/episode/${episode.episode_number}/credits`,
      )
      episodeCreditsUrl.searchParams.set('api_key', apiKey)
      episodeCreditsUrl.searchParams.set('language', getTmdbLanguage())

      const credits = await fetchJson<TmdbCreditsResponse>(episodeCreditsUrl.toString())
      const externalIdsUrl = new URL(
        `${TMDB_BASE_URL}/tv/${sourceId}/season/${seasonNumber}/episode/${episode.episode_number}/external_ids`,
      )
      externalIdsUrl.searchParams.set('api_key', apiKey)
      externalIdsUrl.searchParams.set('language', getTmdbLanguage())

      const externalIds = await fetchJson<TmdbEpisodeExternalIds>(externalIdsUrl.toString()).catch(
        () => ({ imdb_id: null } as TmdbEpisodeExternalIds),
      )
      const cast = dedupeCastMembers([
        ...credits.cast.map(mapTmdbCast),
        ...(episode.guest_stars?.map(mapTmdbCast) ?? []),
      ])
      const castSignals = await fetchCastSignals(apiKey, cast)
      const secondaryRatings = await fetchOmdbRatings(externalIds.imdb_id)
      return [episode.episode_number, { ...castSignals, secondaryRatings }] as const
    }),
  )
  const episodeCastMap = Object.fromEntries(episodeCredits)
  const episodeAppearanceMap = buildEpisodeAppearanceMap(
    season.episodes.map((episode) => ({
      episodeNumber: episode.episode_number,
      cast: episodeCastMap[episode.episode_number]?.cast ?? [],
    })),
  )
  const averageSeasonEpisodeRuntime = getAverageEpisodeRuntime(season.episodes)
  const seasonCoreIds = new Set((season.credits?.cast ?? []).map((member) => String(member.id)))
  const seasonCast = withCastMetrics(
    dedupeCastMembers([
      ...(season.credits?.cast?.map(mapTmdbCast) ?? []),
      ...Object.values(episodeCastMap).flatMap((entry) => entry.cast),
    ]),
    {
      seasonAppearanceMap,
      episodeAppearanceMap,
      averageRuntimeMinutes: averageSeasonEpisodeRuntime,
    },
  )
  const seasonCastSignals = await fetchCastSignals(apiKey, seasonCast)
  const seasonCastGroups = buildSeasonCastGroups(seasonCastSignals.cast, recurringIds, seasonCoreIds)
  const seasonPrimaryRating =
    season.vote_average ||
    (season.episodes.length > 0
      ? Number(
          (
            season.episodes.reduce((total, episode) => total + (episode.vote_average || 0), 0) /
            season.episodes.length
          ).toFixed(1),
        )
      : null)
  const seasonSecondaryRatings = averageRatings(
    Object.values(episodeCastMap).flatMap((entry) => entry.secondaryRatings ?? []),
  )

  return {
    provider,
    mediaType: 'tv',
    sourceId,
    seasonNumber,
    title: season.name,
    showTitle: show.name,
    overview: season.overview,
    imageUrl: normalizeTmdbImage(season.poster_path, 'w500'),
    fallbackImageUrl: normalizeTmdbImage(show.poster_path, 'w342'),
    airDate: season.air_date,
    year: extractYear(season.air_date),
    episodeCount: season.episodes.length,
    rating: seasonPrimaryRating,
    ratingScale: 10,
    ratingSource: 'IMDb',
    secondaryRatings: seasonSecondaryRatings,
    cast: seasonCastSignals.cast,
    castGroups: seasonCastGroups,
    warnings: buildMediaWarnings({
      title: season.name,
      description: season.overview,
      russianActorCount: seasonCastSignals.russianActorCount,
    }),
    highlights: buildMediaHighlights({
      title: season.name,
      description: season.overview,
      ukrainianActorCount: seasonCastSignals.ukrainianActorCount,
    }),
    episodes: season.episodes.map((episode) => ({
      ...mapTmdbEpisode(episode),
      fallbackImageUrl:
        normalizeTmdbImage(episode.still_path, 'w500') ??
        normalizeTmdbImage(season.poster_path, 'w342') ??
        normalizeTmdbImage(show.poster_path, 'w342'),
      secondaryRatings: episodeCastMap[episode.episode_number]?.secondaryRatings ?? [],
      cast: withCastMetrics(episodeCastMap[episode.episode_number]?.cast ?? [], {
        seasonAppearanceMap,
        episodeAppearanceMap,
        averageRuntimeMinutes: averageSeasonEpisodeRuntime,
      }),
      castGroups: buildEpisodeCastGroups(
        withCastMetrics(episodeCastMap[episode.episode_number]?.cast ?? [], {
          seasonAppearanceMap,
          episodeAppearanceMap,
          averageRuntimeMinutes: averageSeasonEpisodeRuntime,
        }),
        recurringIds,
        seasonCoreIds,
      ),
      warnings: buildMediaWarnings({
        title: episode.name,
        description: episode.overview,
        russianActorCount: episodeCastMap[episode.episode_number]?.russianActorCount ?? 0,
      }),
      highlights: buildMediaHighlights({
        title: episode.name,
        description: episode.overview,
        ukrainianActorCount: episodeCastMap[episode.episode_number]?.ukrainianActorCount ?? 0,
      }),
    })),
  }
}

export const fetchActorDetails = async (sourceId: string): Promise<ActorDetails> => {
  const apiKey = getTmdbApiKey()
  const personUrl = new URL(`${TMDB_BASE_URL}/person/${sourceId}`)
  personUrl.searchParams.set('api_key', apiKey)
  personUrl.searchParams.set('language', getTmdbLanguage())

  const creditsUrl = new URL(`${TMDB_BASE_URL}/person/${sourceId}/combined_credits`)
  creditsUrl.searchParams.set('api_key', apiKey)
  creditsUrl.searchParams.set('language', getTmdbLanguage())

  const [person, credits] = await Promise.all([
    fetchJson<TmdbPerson>(personUrl.toString()),
    fetchJson<TmdbCombinedCredits>(creditsUrl.toString()),
  ])

  const items: ActorCreditsItem[] = credits.cast
    .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
    .map((item) => ({
      id: `tmdb-${item.media_type}-${item.id}`,
      provider: 'tmdb' as const,
      mediaType: item.media_type,
      sourceId: String(item.id),
      title: item.title ?? item.name ?? '',
      year: extractYear(item.release_date ?? item.first_air_date ?? null),
      releaseDate: item.release_date ?? item.first_air_date ?? null,
      released: isReleased(item.release_date ?? item.first_air_date ?? null),
      imageUrl: normalizeTmdbImage(item.poster_path, 'w342'),
      role: item.character ?? null,
    }))
    .sort((left, right) => (right.year ?? '').localeCompare(left.year ?? ''))

  return {
    id: String(person.id),
    name: person.name,
    biography: person.biography,
    imageUrl: normalizeTmdbImage(person.profile_path, 'w500'),
    knownForDepartment: localizeKnownForDepartment(person.known_for_department),
    isDeceased: Boolean(person.deathday),
    isRussian: isRussianCitizenSignal(person.place_of_birth),
    isUkrainian: isUkrainianCitizenSignal(person.place_of_birth),
    warnings: isRussianCitizenSignal(person.place_of_birth)
      ? [i18n.t('actor.warnings.russianBirthplace')]
      : [],
    highlights: isUkrainianCitizenSignal(person.place_of_birth)
      ? [i18n.t('actor.warnings.ukrainianBirthplace')]
      : [],
    credits: items,
  }
}

export const getReleaseState = (releaseDate: string | null) => ({
  releaseDate,
  released: isReleased(releaseDate),
})
