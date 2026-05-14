import { Suspense, useEffect, useState } from 'react'
import AutoStoriesRoundedIcon from '@mui/icons-material/AutoStoriesRounded'
import DirectionsCarRoundedIcon from '@mui/icons-material/DirectionsCarRounded'
import DirectionsWalkRoundedIcon from '@mui/icons-material/DirectionsWalkRounded'
import FlightRoundedIcon from '@mui/icons-material/FlightRounded'
import LiveTvRoundedIcon from '@mui/icons-material/LiveTvRounded'
import MovieRoundedIcon from '@mui/icons-material/MovieRounded'
import RocketLaunchRoundedIcon from '@mui/icons-material/RocketLaunchRounded'
import SportsEsportsRoundedIcon from '@mui/icons-material/SportsEsportsRounded'
import TrainRoundedIcon from '@mui/icons-material/TrainRounded'
import { Box, CircularProgress, Tab, Tabs, Typography } from '@mui/material'
import { useQueries } from '@tanstack/react-query'
import { Navigate, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { fetchMediaShellDetails, getAvailableHomeSections, getMissingProviders } from '@/features/discover/api'
import { useDiscoveryLanguage, useHomeSectionSuspenseQuery } from '@/features/discover/queries'
import type { HomeSectionKey } from '@/features/discover/types'
import { buildFunFact } from '@/features/library/funFacts'
import { mapLibraryItemToMediaCard, mapLibraryItemToMediaCardWithSeasons } from '@/features/library/mappers'
import {
  useLibrarySummaryQuery,
  useToggleAbandonedMutation,
  useToggleConsumedMutation,
  useToggleFavouriteMutation,
  useToggleWishlistMutation,
  useUserLibraryQuery,
} from '@/features/library/queries'
import type { UserMediaRecord } from '@/features/library/types'
import { useRecentNotificationsQuery } from '@/features/social/queries'
import { useAuthStore } from '@/lib/store/authStore'
import { formatCompactDuration } from '@/shared/i18n/formatters'
import { Button } from '@/shared/ui/Button'

import {
  AttributionLink,
  AttributionText,
  Content,
  DashboardCard,
  DashboardHero,
  DashboardStat,
  DashboardStatLabel,
  DashboardStats,
  DashboardStatValue,
  DashboardStoryCard,
  DashboardStoryGlow,
  DashboardStoryIconWrap,
  DashboardStoryLayout,
  DashboardStoryText,
  DashboardStoryValue,
  DashboardTabDescription,
  DashboardTabsWrap,
  HeroCard,
  HeroDescription,
  HeroEyebrow,
  HeroTitle,
  NoticeCard,
  NoticeTitle,
  PageRoot,
  PageState,
  PriorityQueueCard,
  PriorityQueueGrid,
  PriorityQueueHeader,
  PriorityQueueTitle,
  SectionsGrid,
  SpotlightCard,
  SpotlightDescription,
  SpotlightEyebrow,
  SpotlightLayout,
  SpotlightMeta,
  SpotlightPoster,
  SpotlightPosterFallback,
  SpotlightTitle,
} from '@/pages/home/HomePage.styles'
import {
  MediaSection,
  MediaSectionSkeleton,
} from '@/shared/ui/media/MediaSection'
import { MediaCard } from '@/shared/ui/media/MediaCard'
import { InfoDrawer } from '@/shared/ui/overlays/InfoDrawer'
import { PendingMediaBadge } from '@/shared/ui/media/PendingMediaBadge'
import { getPendingMediaBadgeLabel } from '@/shared/ui/media/pendingMediaBadgeLabel'

const sectionTranslationKeyMap: Record<HomeSectionKey, string> = {
  movies: 'home.sections.movies',
  shows: 'home.sections.shows',
  games: 'home.sections.games',
}

type OverviewTabKey = 'series' | 'movies' | 'games'
type FunFactMode = 'walk' | 'drive' | 'rail' | 'flight' | 'space' | undefined
type HomeMediaCard = ReturnType<typeof mapLibraryItemToMediaCard>

const getLibraryRecordKey = (item: Pick<UserMediaRecord, 'provider' | 'mediaType' | 'sourceId'>) =>
  `${item.provider}_${item.mediaType}_${item.sourceId}`

const FunFactIconDisplay = ({ mode }: { mode: FunFactMode }) => {
  switch (mode) {
    case 'walk':
      return <DirectionsWalkRoundedIcon fontSize="large" />
    case 'drive':
      return <DirectionsCarRoundedIcon fontSize="large" />
    case 'rail':
      return <TrainRoundedIcon fontSize="large" />
    case 'flight':
      return <FlightRoundedIcon fontSize="large" />
    case 'space':
      return <RocketLaunchRoundedIcon fontSize="large" />
    default:
      return <AutoStoriesRoundedIcon fontSize="large" />
  }
}

const getStableIndexFromSeed = (seed: string, size: number) => {
  if (size <= 0) {
    return 0
  }

  let hash = 0

  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0
  }

  return hash % size
}

const isLiveCompletedSeries = (
  item: UserMediaRecord,
  seasons: Array<{
    seasonNumber: number
    airDate: string | null
    episodeCount: number
    isSpecial: boolean
  }>,
) => {
  const today = new Date().toISOString().slice(0, 10)
  const releasedSeasons = seasons.filter(
    (season) => !season.isSpecial && Boolean(season.airDate && season.airDate <= today),
  )

  if (releasedSeasons.length === 0) {
    return false
  }

  return releasedSeasons.every((season) => {
    const storedSeason = item.seasons?.[String(season.seasonNumber)]

    if (!storedSeason) {
      return false
    }

    const storedEpisodes = Object.values(storedSeason.episodes ?? {}).filter(
      (episode) => !episode.airDate || episode.airDate <= today,
    )

    if (storedEpisodes.length > 0) {
      return storedEpisodes.filter((episode) => episode.watched).length >= season.episodeCount
    }

    return storedSeason.watched && (storedSeason.episodeCount ?? 0) >= season.episodeCount
  })
}

const HomeSectionContent = ({
                              sectionKey,
                              excludedIds,
                              libraryActions,
                            }: {
  sectionKey: HomeSectionKey
  excludedIds: Set<string>
  libraryActions: {
    recordsById: Map<string, UserMediaRecord>
    onToggleFavourite: NonNullable<Parameters<typeof MediaSection>[0]['libraryActions']>['onToggleFavourite']
    onToggleWishlist: NonNullable<Parameters<typeof MediaSection>[0]['libraryActions']>['onToggleWishlist']
    onToggleConsumed: NonNullable<Parameters<typeof MediaSection>[0]['libraryActions']>['onToggleConsumed']
    onToggleAbandoned?: NonNullable<Parameters<typeof MediaSection>[0]['libraryActions']>['onToggleAbandoned']
  }
}) => {
  const { t } = useTranslation()
  const { data } = useHomeSectionSuspenseQuery(sectionKey)
  const filteredItems = data.items.filter(
    (item) => !excludedIds.has(`${item.provider}_${item.mediaType}_${item.sourceId}`),
  )

  if (filteredItems.length === 0) {
    return null
  }

  return (
    <MediaSection
      title={t(sectionTranslationKeyMap[sectionKey])}
      items={filteredItems}
      libraryActions={libraryActions}
    />
  )
}

export const HomePage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const [city, setCity] = useState<{ name: string; lat: number; lng: number } | null>(null)
  const [overviewTab, setOverviewTab] = useState<OverviewTabKey>('series')
  const [isFeaturedDescriptionOpen, setIsFeaturedDescriptionOpen] = useState(false)
  const unknownCityLabel = t('overview.unknownCity')
  const zeroDurationLabel = t('duration.short.minute', { count: 0 })
  const discoveryLanguage = useDiscoveryLanguage()

  const libraryQuery = useUserLibraryQuery(user?.uid ?? null)
  const summaryQuery = useLibrarySummaryQuery(user?.uid ?? null)
  const toggleFavouriteMutation = useToggleFavouriteMutation(user?.uid ?? null)
  const toggleWishlistMutation = useToggleWishlistMutation(user?.uid ?? null)
  const toggleConsumedMutation = useToggleConsumedMutation(user?.uid ?? null)
  const toggleAbandonedMutation = useToggleAbandonedMutation(user?.uid ?? null)
  const notificationsQuery = useRecentNotificationsQuery(user?.uid ?? null)

  const availableSections = getAvailableHomeSections()
  const missingProviders = getMissingProviders()
  const libraryItems = libraryQuery.data ?? []

  const favouriteItems = libraryItems.filter((item) => item.isFavourite && !item.abandoned)
  const favouriteCards = favouriteItems.map(mapLibraryItemToMediaCard)

  const wishlistedItems = libraryItems.filter((item) => item.isWishlisted)
  const wishlistedCards = wishlistedItems.map(mapLibraryItemToMediaCard)
  const wishlistedSeries = wishlistedCards.filter((item) => item.mediaType === 'tv').slice(0, 6)
  const wishlistedMovies = wishlistedCards.filter((item) => item.mediaType === 'movie').slice(0, 6)
  const wishlistedGames = wishlistedCards.filter((item) => item.mediaType === 'game').slice(0, 6)

  const releasedButPendingNonTv = libraryItems
    .filter(
      (item) =>
        item.mediaType !== 'tv' &&
        item.isFavourite &&
        !item.abandoned &&
        item.released &&
        !item.consumed,
    )
    .map(mapLibraryItemToMediaCard)

  const upcomingReleases = libraryItems
    .filter((item) => {
      if (
        !item.releaseDate ||
        item.released ||
        ((!item.isFavourite || item.abandoned) && !item.isWishlisted)
      ) {
        return false
      }

      const releaseDate = new Date(item.releaseDate)
      const today = new Date()
      const diffDays = (releaseDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)

      return diffDays >= 0 && diffDays <= 31
    })
    .sort((left, right) => (left.releaseDate ?? '').localeCompare(right.releaseDate ?? ''))
    .slice(0, 6)
    .map((item) => ({
      ...mapLibraryItemToMediaCard(item),
      description: item.releaseDate
        ? t('home.releasesOn', { date: item.releaseDate })
        : '',
    }))

  const hasTrackedItems = libraryItems.some(
    (item) => (item.isFavourite && !item.abandoned) || item.isWishlisted,
  )

  const excludedIds = new Set(
    libraryItems
      .filter((item) => item.isFavourite || item.isWishlisted)
      .map((item) => `${item.provider}_${item.mediaType}_${item.sourceId}`),
  )

  const newlyReleasedFromWishlist = (notificationsQuery.data ?? [])
    .filter((item) => item.type === 'release' && item.media)
    .map((item) => item.media!)
    .filter(
      (item) =>
        !excludedIds.has(`${item.provider}_${item.mediaType}_${item.sourceId}`) || item.released,
    )
    .slice(0, 6)

  const libraryRecordsById = new Map(
    libraryItems.map((item) => [getLibraryRecordKey(item), item]),
  )

  const favouriteTvItems = favouriteItems.filter(
    (item) => item.mediaType === 'tv' && item.released,
  )

  const favouriteTvDetailsQueries = useQueries({
    queries: favouriteTvItems.map((item) => ({
      queryKey: [
        'media-shell',
        item.provider,
        item.mediaType,
        item.sourceId,
        discoveryLanguage,
      ],
      queryFn: () => fetchMediaShellDetails(item.provider, item.mediaType, item.sourceId),
      staleTime: 1000 * 60 * 15,
      gcTime: 1000 * 60 * 45,
      refetchOnMount: false,
      refetchOnReconnect: false,
    })),
  })

  const derivedTvEpisodeStats = favouriteTvDetailsQueries.reduce(
    (totals, query, index) => {
      const data = query.data
      const item = favouriteTvItems[index]

      if (!data || data.mediaType !== 'tv' || !item) {
        return totals
      }

      const today = new Date().toISOString().slice(0, 10)
      const airedEpisodesTotal = data.seasons.reduce((seasonTotal, season) => {
        if (season.isSpecial) {
          return seasonTotal
        }

        if (season.airDate && season.airDate > today) {
          return seasonTotal
        }

        return seasonTotal + season.episodeCount
      }, 0)

      if (item.consumed) {
        totals.watched += airedEpisodesTotal
        return totals
      }

      const trackedSeasons = Object.values(item.seasons ?? {}).filter(
        (season) => season.seasonNumber !== 0,
      )

      const trackedEpisodeCounts = trackedSeasons.reduce(
        (seasonTotals, season) => {
          const hasEpisodeBreakdown = Object.keys(season.episodes ?? {}).length > 0

          if (!hasEpisodeBreakdown) {
            if (!season.airDate || season.airDate <= today) {
              if (season.watched) {
                seasonTotals.watched += season.episodeCount
              } else {
                seasonTotals.unwatched += season.episodeCount
              }
            }

            return seasonTotals
          }

          Object.values(season.episodes ?? {}).forEach((episode) => {
            if (episode.airDate && episode.airDate > today) {
              return
            }

            if (episode.watched) {
              seasonTotals.watched += 1
            } else {
              seasonTotals.unwatched += 1
            }
          })

          return seasonTotals
        },
        { watched: 0, unwatched: 0 },
      )

      const trackedAiredTotal = trackedEpisodeCounts.watched + trackedEpisodeCounts.unwatched
      const missingAiredEpisodes = Math.max(0, airedEpisodesTotal - trackedAiredTotal)

      totals.watched += trackedEpisodeCounts.watched
      totals.unwatched += trackedEpisodeCounts.unwatched + missingAiredEpisodes

      return totals
    },
    { watched: 0, unwatched: 0 },
  )

  const liveCompletedTvIds = new Set(
    favouriteTvDetailsQueries.flatMap((query, index) => {
      const data = query.data
      const item = favouriteTvItems[index]

      if (!data || data.mediaType !== 'tv' || !item) {
        return []
      }

      return isLiveCompletedSeries(item, data.seasons) ? [item.id] : []
    }),
  )

  const releasedButPendingTvCards = favouriteTvItems.reduce<HomeMediaCard[]>(
    (cards, item, index) => {
      const query = favouriteTvDetailsQueries[index]
      const data = query?.data
      const card = mapLibraryItemToMediaCardWithSeasons(
        item,
        data?.mediaType === 'tv' ? data.seasons : null,
      )
      const leftAired = card.progress?.kind === 'tv' ? (card.progress.leftAired ?? 0) : 0

      if (!data || data.mediaType !== 'tv') {
        if (leftAired > 0) {
          cards.push(card)
        }

        return cards
      }

      if (liveCompletedTvIds.has(item.id)) {
        return cards
      }

      if (leftAired > 0) {
        cards.push(card)
      }

      return cards
    },
    [],
  )

  const releasedButPending: HomeMediaCard[] = [
    ...releasedButPendingTvCards,
    ...releasedButPendingNonTv,
  ]

  const randomRewatchReplayItems = [...favouriteItems]
    .filter((item) => item.consumed && item.consumeCount > 0)
    .sort((left, right) => {
      if (right.consumeCount !== left.consumeCount) {
        return right.consumeCount - left.consumeCount
      }

      return left.title.localeCompare(right.title)
    })
    .slice(0, 6)
    .map(mapLibraryItemToMediaCard)

  const overdueCards = [...releasedButPending].sort((left, right) => {
    const leftPriority = left.mediaType === 'tv' ? 0 : left.mediaType === 'movie' ? 1 : 2
    const rightPriority = right.mediaType === 'tv' ? 0 : right.mediaType === 'movie' ? 1 : 2

    if (leftPriority !== rightPriority) {
      return leftPriority - rightPriority
    }

    return (right.releaseDate ?? '').localeCompare(left.releaseDate ?? '')
  })

  const effectiveSummary = summaryQuery.data
    ? {
      ...summaryQuery.data,
      watchedEpisodes: Math.max(
        summaryQuery.data.watchedEpisodes,
        derivedTvEpisodeStats.watched,
      ),
      unwatchedEpisodes: Math.max(
        summaryQuery.data.unwatchedEpisodes,
        derivedTvEpisodeStats.unwatched,
      ),
    }
    : null

  const mediaSectionLibraryActions = {
    recordsById: libraryRecordsById,
    onToggleFavourite: (media: Parameters<typeof toggleFavouriteMutation.mutateAsync>[0]) => {
      void toggleFavouriteMutation.mutateAsync(media)
    },
    onToggleWishlist: (media: Parameters<typeof toggleWishlistMutation.mutateAsync>[0]) => {
      void toggleWishlistMutation.mutateAsync(media)
    },
    onToggleConsumed: (media: Parameters<typeof toggleConsumedMutation.mutateAsync>[0]) => {
      void toggleConsumedMutation.mutateAsync(media)
    },
    onToggleAbandoned: (media: Parameters<typeof toggleAbandonedMutation.mutateAsync>[0]) => {
      void toggleAbandonedMutation.mutateAsync(media)
    },
  }

  const dashboardTimeStats = effectiveSummary
    ? [
      {
        label: t('overview.totalWatchTime'),
        value: formatCompactDuration(
          effectiveSummary.moviesWatchMinutes + effectiveSummary.seriesWatchMinutes,
          t,
        ),
      },
    ].filter((item) => item.value !== zeroDurationLabel)
    : []

  const totalWatchTimeValue = dashboardTimeStats[0]?.value ?? null
  const funFact = effectiveSummary ? buildFunFact(effectiveSummary, city, t) : null

  const seriesOverviewStats = effectiveSummary
    ? [
      {
        label: t('overview.followedShows'),
        value: effectiveSummary.followedShows,
        to: '/favourites' as const,
      },
      {
        label: t('overview.watchedEpisodes'),
        value: effectiveSummary.watchedEpisodes,
        to: '/favourites' as const,
      },
      {
        label: t('overview.unwatchedEpisodes'),
        value: effectiveSummary.unwatchedEpisodes,
        to: '/favourites' as const,
      },
      {
        label: t('overview.wishlistedSeries'),
        value: effectiveSummary.wishlistedSeries,
        to: '/wishlist' as const,
      },
      {
        label: t('overview.watchedSeries'),
        value: effectiveSummary.watchedSeries,
        to: '/favourites' as const,
      },
      {
        label: t('overview.unwatchedSeries'),
        value: effectiveSummary.unwatchedSeries,
        to: '/favourites' as const,
      },
    ].filter((item) => item.value !== 0)
    : []

  const moviesOverviewStats = effectiveSummary
    ? [
      {
        label: t('overview.watchedMovies'),
        value: effectiveSummary.watchedMovies,
        to: '/favourites' as const,
      },
      {
        label: t('overview.unwatchedMovies'),
        value: effectiveSummary.unwatchedMovies,
        to: '/favourites' as const,
      },
      {
        label: t('overview.moviesWatchTime'),
        value: formatCompactDuration(effectiveSummary.moviesWatchMinutes, t),
      },
      {
        label: t('overview.wishlistedMovies'),
        value: effectiveSummary.wishlistedMovies,
        to: '/wishlist' as const,
      },
    ].filter((item) => item.value !== 0 && item.value !== zeroDurationLabel)
    : []

  const gamesOverviewStats = effectiveSummary
    ? [
      {
        label: t('overview.gamesPlayed'),
        value: effectiveSummary.gamesPlayed,
        to: '/favourites' as const,
      },
      {
        label: t('overview.gamesToPlay'),
        value: effectiveSummary.gamesToPlay,
        to: '/favourites' as const,
      },
      {
        label: t('overview.wishlistedGames'),
        value: effectiveSummary.wishlistedGames,
        to: '/wishlist' as const,
      },
    ].filter((item) => item.value !== 0)
    : []

  const overviewTabs = [
    {
      key: 'series' as const,
      description: t('overview.tabDescription.series'),
      stats: seriesOverviewStats,
    },
    {
      key: 'movies' as const,
      description: t('overview.tabDescription.movies'),
      stats: moviesOverviewStats,
    },
    {
      key: 'games' as const,
      description: t('overview.tabDescription.games'),
      stats: gamesOverviewStats,
    },
  ]

  const activeOverview = overviewTabs.find((tab) => tab.key === overviewTab) ?? overviewTabs[0]
  const overdueSeed = overdueCards.map((item) => item.id).join('|')
  const featuredReadyItem =
    overdueCards.length > 0
      ? overdueCards[getStableIndexFromSeed(overdueSeed, overdueCards.length)] ?? null
      : null

  const featuredReadyPendingLabel = featuredReadyItem
    ? getPendingMediaBadgeLabel(featuredReadyItem, t)
    : null

  const featuredReadyDescription = featuredReadyItem?.description.trim() || ''
  const shouldShowFeaturedDescriptionSeeAll = featuredReadyDescription.length > 155
  const featuredReadyDescriptionPreview = shouldShowFeaturedDescriptionSeeAll
    ? `${featuredReadyDescription.slice(0, 155).trimEnd()}...`
    : featuredReadyDescription

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation || hasTrackedItems === false) {
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
          )
          const data = (await response.json()) as {
            address?: { city?: string; town?: string; village?: string }
          }
          const name =
            data.address?.city ??
            data.address?.town ??
            data.address?.village ??
            unknownCityLabel

          setCity({ name, lat, lng })
        } catch {
          setCity({ name: unknownCityLabel, lat, lng })
        }
      },
      () => {
        setCity(null)
      },
    )
  }, [hasTrackedItems, unknownCityLabel])

  if (!isAuthResolved) {
    return (
      <PageState>
        <CircularProgress color="primary" />
      </PageState>
    )
  }

  if (!user) {
    return <Navigate to="/auth" />
  }

  return (
    <PageRoot>
      <Content>
        {featuredReadyItem ? (
          <SpotlightCard>
            <SpotlightLayout>
              {featuredReadyItem.imageUrl ? (
                <SpotlightPoster
                  src={featuredReadyItem.imageUrl}
                  alt={featuredReadyItem.title}
                />
              ) : (
                <SpotlightPosterFallback aria-hidden="true" />
              )}

              <Box>
                <SpotlightEyebrow>{t('home.readyBanner.eyebrow')}</SpotlightEyebrow>
                <SpotlightTitle>{featuredReadyItem.title}</SpotlightTitle>

                {featuredReadyDescription ? (
                  <>
                    <SpotlightDescription>
                      {featuredReadyDescriptionPreview}
                    </SpotlightDescription>

                    {shouldShowFeaturedDescriptionSeeAll ? (
                      <Typography
                        component="button"
                        data-debug-see-all="true"
                        data-debug-see-all-label={featuredReadyItem.title}
                        onClick={() => {
                          setIsFeaturedDescriptionOpen(true)
                        }}
                        sx={{
                          mt: 0.5,
                          p: 0,
                          border: 0,
                          background: 'transparent',
                          color: 'rgba(255,255,255,0.92)',
                          fontSize: '0.8rem',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        {t('search.seeAll')}
                      </Typography>
                    ) : null}
                  </>
                ) : null}

                <SpotlightMeta>
                  {featuredReadyPendingLabel ? (
                    <Box
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        minHeight: '34px',
                        px: 1.4,
                        borderRadius: '999px',
                        color: '#fff',
                        background:
                          'linear-gradient(180deg, rgba(255,138,58,0.98) 0%, rgba(244,119,37,0.98) 100%)',
                        border: '1px solid rgba(255,196,148,0.28)',
                        fontWeight: 800,
                        boxShadow: '0 14px 28px rgba(112, 43, 0, 0.22)',
                      }}
                    >
                      {featuredReadyPendingLabel}
                    </Box>
                  ) : null}

                  <Button
                    variant="outlined"
                    sx={{ width: 'auto', px: 2.25, alignSelf: 'center', color: '#fff' }}
                    onClick={() => {
                      void navigate({
                        to: '/title/$provider/$mediaType/$sourceId',
                        params: {
                          provider: featuredReadyItem.provider,
                          mediaType: featuredReadyItem.mediaType,
                          sourceId: featuredReadyItem.sourceId,
                        },
                      })
                    }}
                  >
                    {t('home.readyBanner.primaryCta')}
                  </Button>
                </SpotlightMeta>
              </Box>
            </SpotlightLayout>
          </SpotlightCard>
        ) : null}

        {hasTrackedItems ? (
          <DashboardCard>
            <DashboardHero>
              <DashboardStoryCard>
                <DashboardStoryGlow />
                <DashboardStoryLayout>
                  <DashboardStoryIconWrap>
                    <FunFactIconDisplay mode={funFact?.mode} />
                  </DashboardStoryIconWrap>

                  <Box sx={{ minWidth: 0 }}>
                    {totalWatchTimeValue ? (
                      <DashboardStoryValue>{totalWatchTimeValue}</DashboardStoryValue>
                    ) : null}
                    <DashboardStoryText>
                      {funFact?.text ?? t('overview.storyDefaultBody')}
                    </DashboardStoryText>
                  </Box>
                </DashboardStoryLayout>
              </DashboardStoryCard>
            </DashboardHero>

            <DashboardTabsWrap>
              <Tabs
                value={overviewTab}
                onChange={(_, value: OverviewTabKey) => {
                  setOverviewTab(value)
                }}
                sx={{ minHeight: 0 }}
              >
                <Tab
                  value="series"
                  icon={<LiveTvRoundedIcon fontSize="small" />}
                  iconPosition="start"
                  label={t('overview.tabs.series')}
                />
                <Tab
                  value="movies"
                  icon={<MovieRoundedIcon fontSize="small" />}
                  iconPosition="start"
                  label={t('overview.tabs.movies')}
                />
                <Tab
                  value="games"
                  icon={<SportsEsportsRoundedIcon fontSize="small" />}
                  iconPosition="start"
                  label={t('overview.tabs.games')}
                />
              </Tabs>

              <DashboardTabDescription>
                {activeOverview.description}
              </DashboardTabDescription>

              {activeOverview.stats.length > 0 ? (
                <DashboardStats>
                  {activeOverview.stats.map((stat) => (
                    <DashboardStat
                      key={stat.label}
                      clickable={Boolean('to' in stat && stat.to)}
                      onClick={() => {
                        if (!('to' in stat) || !stat.to) {
                          return
                        }

                        void navigate({ to: stat.to })
                      }}
                      onKeyDown={(event) => {
                        if (
                          !('to' in stat) ||
                          !stat.to ||
                          (event.key !== 'Enter' && event.key !== ' ')
                        ) {
                          return
                        }

                        event.preventDefault()
                        void navigate({ to: stat.to })
                      }}
                      role={'to' in stat && stat.to ? 'button' : undefined}
                      tabIndex={'to' in stat && stat.to ? 0 : undefined}
                    >
                      <DashboardStatValue>{stat.value}</DashboardStatValue>
                      <DashboardStatLabel>{stat.label}</DashboardStatLabel>
                    </DashboardStat>
                  ))}
                </DashboardStats>
              ) : null}
            </DashboardTabsWrap>
          </DashboardCard>
        ) : (
          <HeroCard>
            <HeroEyebrow>{t('home.catalogEyebrow')}</HeroEyebrow>
            <HeroTitle>{t('home.catalogTitle')}</HeroTitle>
            <HeroDescription>{t('home.catalogDescription')}</HeroDescription>
          </HeroCard>
        )}

        {featuredReadyItem ? (
          <InfoDrawer
            open={isFeaturedDescriptionOpen}
            onClose={() => {
              setIsFeaturedDescriptionOpen(false)
            }}
            title={featuredReadyItem.title}
            description={featuredReadyDescription}
            imageUrl={featuredReadyItem.imageUrl}
            eyebrow={featuredReadyPendingLabel}
            ctaLabel={t('home.readyBanner.primaryCta')}
            onCtaClick={() => {
              setIsFeaturedDescriptionOpen(false)
              void navigate({
                to: '/title/$provider/$mediaType/$sourceId',
                params: {
                  provider: featuredReadyItem.provider,
                  mediaType: featuredReadyItem.mediaType,
                  sourceId: featuredReadyItem.sourceId,
                },
              })
            }}
          />
        ) : null}

        {hasTrackedItems && overdueCards.length > 0 ? (
          <PriorityQueueCard>
            <PriorityQueueHeader>
              <PriorityQueueTitle>
                {t('home.sections.continueWatching')}
              </PriorityQueueTitle>
            </PriorityQueueHeader>

            <PriorityQueueGrid>
              {overdueCards.map((item) => {
                const libraryRecord = libraryRecordsById.get(
                  `${item.provider}_${item.mediaType}_${item.sourceId}`,
                )

                return (
                  <MediaCard
                    key={item.id}
                    item={item}
                    hideProgress
                    visualOverlay={(() => {
                      const pendingLabel = getPendingMediaBadgeLabel(item, t)

                      return pendingLabel ? <PendingMediaBadge label={pendingLabel} /> : null
                    })()}
                    quickActions={{
                      isFavourite: libraryRecord?.isFavourite ?? false,
                      isWishlisted: libraryRecord?.isWishlisted ?? false,
                      isConsumed: libraryRecord?.consumed ?? false,
                      isAbandoned: libraryRecord?.abandoned ?? false,
                      isFavouritePending:
                        toggleFavouriteMutation.isPending &&
                        toggleFavouriteMutation.variables?.sourceId === item.sourceId &&
                        toggleFavouriteMutation.variables?.mediaType === item.mediaType &&
                        toggleFavouriteMutation.variables?.provider === item.provider,
                      isWishlistPending:
                        toggleWishlistMutation.isPending &&
                        toggleWishlistMutation.variables?.sourceId === item.sourceId &&
                        toggleWishlistMutation.variables?.mediaType === item.mediaType &&
                        toggleWishlistMutation.variables?.provider === item.provider,
                      isConsumedPending:
                        toggleConsumedMutation.isPending &&
                        toggleConsumedMutation.variables?.sourceId === item.sourceId &&
                        toggleConsumedMutation.variables?.mediaType === item.mediaType &&
                        toggleConsumedMutation.variables?.provider === item.provider,
                      isAbandonedPending:
                        toggleAbandonedMutation.isPending &&
                        toggleAbandonedMutation.variables?.sourceId === item.sourceId &&
                        toggleAbandonedMutation.variables?.mediaType === item.mediaType &&
                        toggleAbandonedMutation.variables?.provider === item.provider,
                      onToggleFavourite: item.released
                        ? () => {
                          void toggleFavouriteMutation.mutateAsync({
                            provider: item.provider,
                            mediaType: item.mediaType,
                            sourceId: item.sourceId,
                            title: item.title,
                            tagline: '',
                            description: item.description,
                            imageUrl: item.imageUrl,
                            backdropUrl: item.imageUrl,
                            year: item.year,
                            releaseDate: item.releaseDate,
                            released: item.released,
                            runtimeMinutes: item.runtimeMinutes,
                            rating: item.rating,
                            ratingScale: item.ratingScale,
                            ratingSource: item.ratingSource,
                            secondaryRatings: item.secondaryRatings ?? [],
                            genres: [],
                            status: null,
                            runtime: null,
                            platforms: item.platforms,
                            seasons: [],
                            developerName: null,
                            developerIconUrl: null,
                            watchLink: null,
                            watchLabel: null,
                            trailerUrl: null,
                            cast: [],
                            warnings: [],
                            highlights: [],
                            metadata: [],
                            relatedTitles: null,
                          })
                        }
                        : undefined,
                      onToggleWishlist: !item.released
                        ? () => {
                          void toggleWishlistMutation.mutateAsync({
                            provider: item.provider,
                            mediaType: item.mediaType,
                            sourceId: item.sourceId,
                            title: item.title,
                            tagline: '',
                            description: item.description,
                            imageUrl: item.imageUrl,
                            backdropUrl: item.imageUrl,
                            year: item.year,
                            releaseDate: item.releaseDate,
                            released: item.released,
                            runtimeMinutes: item.runtimeMinutes,
                            rating: item.rating,
                            ratingScale: item.ratingScale,
                            ratingSource: item.ratingSource,
                            secondaryRatings: item.secondaryRatings ?? [],
                            genres: [],
                            status: null,
                            runtime: null,
                            platforms: item.platforms,
                            seasons: [],
                            developerName: null,
                            developerIconUrl: null,
                            watchLink: null,
                            watchLabel: null,
                            trailerUrl: null,
                            cast: [],
                            warnings: [],
                            highlights: [],
                            metadata: [],
                            relatedTitles: null,
                          })
                        }
                        : undefined,
                      onToggleConsumed:
                        item.released && libraryRecord?.isFavourite
                          ? () => {
                            void toggleConsumedMutation.mutateAsync({
                              provider: item.provider,
                              mediaType: item.mediaType,
                              sourceId: item.sourceId,
                              title: item.title,
                              tagline: '',
                              description: item.description,
                              imageUrl: item.imageUrl,
                              backdropUrl: item.imageUrl,
                              year: item.year,
                              releaseDate: item.releaseDate,
                              released: item.released,
                              runtimeMinutes: item.runtimeMinutes,
                              rating: item.rating,
                              ratingScale: item.ratingScale,
                              ratingSource: item.ratingSource,
                              secondaryRatings: item.secondaryRatings ?? [],
                              genres: [],
                              status: null,
                              runtime: null,
                              platforms: item.platforms,
                              seasons: [],
                              developerName: null,
                              developerIconUrl: null,
                              watchLink: null,
                              watchLabel: null,
                              trailerUrl: null,
                              cast: [],
                              warnings: [],
                              highlights: [],
                              metadata: [],
                              relatedTitles: null,
                            })
                          }
                          : undefined,
                      onToggleAbandoned:
                        item.mediaType === 'tv' && libraryRecord?.isFavourite
                          ? () => {
                            void toggleAbandonedMutation.mutateAsync({
                              provider: item.provider,
                              mediaType: item.mediaType,
                              sourceId: item.sourceId,
                              title: item.title,
                              tagline: '',
                              description: item.description,
                              imageUrl: item.imageUrl,
                              backdropUrl: item.imageUrl,
                              year: item.year,
                              releaseDate: item.releaseDate,
                              released: item.released,
                              runtimeMinutes: item.runtimeMinutes,
                              rating: item.rating,
                              ratingScale: item.ratingScale,
                              ratingSource: item.ratingSource,
                              secondaryRatings: item.secondaryRatings ?? [],
                              genres: [],
                              status: null,
                              runtime: null,
                              platforms: item.platforms,
                              seasons: [],
                              developerName: null,
                              developerIconUrl: null,
                              watchLink: null,
                              watchLabel: null,
                              trailerUrl: null,
                              cast: [],
                              warnings: [],
                              highlights: [],
                              metadata: [],
                              relatedTitles: null,
                            })
                          }
                          : undefined,
                    }}
                  />
                )
              })}
            </PriorityQueueGrid>
          </PriorityQueueCard>
        ) : null}

        {!hasTrackedItems && missingProviders.length > 0 ? (
          <NoticeCard>
            <NoticeTitle variant="subtitle1">
              {t('home.configurationTitle')}
            </NoticeTitle>

            <Typography color="text.secondary">
              {t('home.configurationDescription', {
                providers: missingProviders.join(', '),
              })}
            </Typography>
          </NoticeCard>
        ) : null}

        <SectionsGrid>
          {hasTrackedItems && newlyReleasedFromWishlist.length > 0 ? (
            <MediaSection
              title={t('home.sections.releasedFromWishlist')}
              items={newlyReleasedFromWishlist}
              libraryActions={mediaSectionLibraryActions}
            />
          ) : null}

          {hasTrackedItems && upcomingReleases.length > 0 ? (
            <MediaSection
              title={t('home.sections.upcoming')}
              items={upcomingReleases}
              libraryActions={mediaSectionLibraryActions}
            />
          ) : null}

          {hasTrackedItems && randomRewatchReplayItems.length > 0 ? (
            <MediaSection
              title={t('home.sections.timeToRewatch')}
              items={randomRewatchReplayItems}
              libraryActions={mediaSectionLibraryActions}
            />
          ) : null}

          {hasTrackedItems ? (
            <>
              {favouriteCards.length === 0 && wishlistedSeries.length > 0 ? (
                <MediaSection
                  title={t('wishlist.sections.series')}
                  items={wishlistedSeries}
                  libraryActions={mediaSectionLibraryActions}
                />
              ) : null}

              {favouriteCards.length === 0 && wishlistedMovies.length > 0 ? (
                <MediaSection
                  title={t('wishlist.sections.movies')}
                  items={wishlistedMovies}
                  libraryActions={mediaSectionLibraryActions}
                />
              ) : null}

              {favouriteCards.length === 0 && wishlistedGames.length > 0 ? (
                <MediaSection
                  title={t('wishlist.sections.games')}
                  items={wishlistedGames}
                  libraryActions={mediaSectionLibraryActions}
                />
              ) : null}
            </>
          ) : (
            availableSections.map((sectionKey) => (
              <Suspense key={sectionKey} fallback={<MediaSectionSkeleton />}>
                <HomeSectionContent
                  sectionKey={sectionKey}
                  excludedIds={excludedIds}
                  libraryActions={mediaSectionLibraryActions}
                />
              </Suspense>
            ))
          )}
        </SectionsGrid>

        {!hasTrackedItems && availableSections.includes('games') ? (
          <AttributionText variant="body2">
            {t('home.rawgAttributionPrefix')}{' '}
            <AttributionLink
              href="https://rawg.io/"
              target="_blank"
              rel="noreferrer"
            >
              RAWG
            </AttributionLink>
            .
          </AttributionText>
        ) : null}
      </Content>
    </PageRoot>
  )
}
