import { useQueries } from '@tanstack/react-query'
import { Suspense, useMemo, useState } from 'react'
import BookmarkRoundedIcon from '@mui/icons-material/BookmarkRounded'
import BlockRoundedIcon from '@mui/icons-material/BlockRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import DoNotDisturbAltRoundedIcon from '@mui/icons-material/DoNotDisturbAltRounded'
import FlagCircleRoundedIcon from '@mui/icons-material/FlagCircleRounded'
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded'
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded'
import RssFeedRoundedIcon from '@mui/icons-material/RssFeedRounded'
import ShareRoundedIcon from '@mui/icons-material/ShareRounded'
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded'
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded'
import { Box, CircularProgress, Skeleton, Typography } from '@mui/material'
import { Navigate, useNavigate, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { fetchSeasonDetails } from '@/features/discover/api'
import { useDiscoveryLanguage, useMediaDetailsEnhancementsSuspenseQuery, useMediaDetailsQuery, useMediaShellDetailsQuery } from '@/features/discover/queries'
import type { CatalogProvider, MediaDetails, MediaType, SeasonDetails, TrailerSource } from '@/features/discover/types'
import type { UserMediaRecord } from '@/features/library/types'
import {
  useDecrementConsumedMutation,
  useIncrementReplayMutation,
  useToggleAbandonedMutation,
  useToggleConsumedMutation,
  useToggleSeasonWatchedMutation,
  useToggleFavouriteMutation,
  useToggleWishlistMutation,
  useUserLibraryQuery,
  useUserMediaRecordQuery,
} from '@/features/library/queries'
import { useFriendsQuery, useRecommendToFriendMutation } from '@/features/social/queries'
import { useAuthStore } from '@/lib/store/authStore'
import {
  ActionButton,
  ActionsCard,
  ActionsRow,
  Backdrop,
  BodyCard,
  BodyGrid,
  BodyText,
  Content,
  HeroRow,
  FactLabel,
  FactLogoImage,
  FactLogoLink,
  FactLogoRow,
  FactList,
  FactRow,
  FactValue,
  HeroCard,
  HeroContent,
  HeroEyebrow,
  HeroTagline,
  HeroTitle,
  MetaChip,
  MetaRow,
  PageRoot,
  PageState,
  Poster,
  PosterFallback,
  DeveloperIcon,
  DeveloperIdentity,
  EpisodeRatingsCard,
  EpisodeRatingsCell,
  EpisodeRatingsCellLabel,
  EpisodeRatingsCellValue,
  EpisodeRatingsHint,
  EpisodeRatingsLayout,
  EpisodeRatingsEpisodeRow,
  EpisodeRatingsEpisodesColumn,
  EpisodeRatingsRowGrid,
  EpisodeRatingsScroller,
  EpisodeRatingsSeasonColumn,
  EpisodeRatingsSeasonEpisodes,
  EpisodeRatingsSeasonLabel,
  EpisodeRatingsSeasonMeta,
  EpisodeRatingsSeasonRow,
  EpisodeRatingsViewport,
  SeasonsGrid,
  SectionTitle,
} from '@/pages/details/DetailsPage.styles'
import { MediaCard } from '@/shared/ui/media/MediaCard'
import { CastSection } from '@/shared/ui/cast/CastSection'
import { DetailsBackButton } from '@/shared/ui/details/DetailsBackButton'
import { MediaCarousel } from '@/shared/ui/media/MediaCarousel'
import { RussianContentPrompt } from '@/shared/ui/notices/RussianContentPrompt'
import { InfoDrawer } from '@/shared/ui/overlays/InfoDrawer'
import { SignalBanner } from '@/shared/ui/notices/SignalBanner'
import { GamePlatformBadges } from '@/shared/ui/platforms/GamePlatformBadges'
import { RatingsRow } from '@/shared/ui/ratings/RatingsRow'
import { Tooltip } from '@/shared/ui/Tooltip'
import { RatingBadge } from '@/shared/ui/ratings/RatingBadge'
import { getRatingTone } from '@/shared/ui/ratings/ratingUtils'

const normalizeSeasonCardText = (value: string | null | undefined) =>
  (value ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const DetailsEnhancementsContent = ({
  provider,
  mediaType,
  sourceId,
  libraryRecordsById,
  onToggleFavourite,
  onToggleWishlist,
  onToggleConsumed,
  onToggleAbandoned,
  onDeclineWarning,
  storageKey,
}: {
  provider: CatalogProvider
  mediaType: MediaType
  sourceId: string
  libraryRecordsById: Map<string, UserMediaRecord>
  onToggleFavourite: (media: MediaDetails) => void
  onToggleWishlist: (media: MediaDetails) => void
  onToggleConsumed: (media: MediaDetails) => void
  onToggleAbandoned: (media: MediaDetails) => void
  onDeclineWarning: () => void
  storageKey: string
}) => {
  const { t } = useTranslation()
  const enhancementsQuery = useMediaDetailsEnhancementsSuspenseQuery(provider, mediaType, sourceId)
  const fullDetailsQuery = useMediaDetailsQuery(provider, mediaType, sourceId, true)
  const enhancements = enhancementsQuery.data
  const relatedTitles = fullDetailsQuery.data?.relatedTitles ?? enhancements.relatedTitles
  const groupedRelatedTitles = relatedTitles
    ? {
        tv: [...relatedTitles.items]
          .filter((item) => item.mediaType === 'tv')
          .sort((left, right) => (right.releaseDate ?? right.year ?? '').localeCompare(left.releaseDate ?? left.year ?? '')),
        movie: [...relatedTitles.items]
          .filter((item) => item.mediaType === 'movie')
          .sort((left, right) => (right.releaseDate ?? right.year ?? '').localeCompare(left.releaseDate ?? left.year ?? '')),
        game: [...relatedTitles.items]
          .filter((item) => item.mediaType === 'game')
          .sort((left, right) => (right.releaseDate ?? right.year ?? '').localeCompare(left.releaseDate ?? left.year ?? '')),
      }
    : null

  return (
    <>
      <RussianContentPrompt
        warnings={enhancements.warnings}
        storageKey={storageKey}
        onDecline={onDeclineWarning}
      />

      {groupedRelatedTitles?.tv.length ? (
        <MediaCarousel
          title={`${relatedTitles!.title} · TV Shows`}
          items={groupedRelatedTitles.tv}
          subtle
          libraryActions={{
            recordsById: libraryRecordsById,
            onToggleFavourite,
            onToggleWishlist,
            onToggleConsumed,
            onToggleAbandoned,
          }}
        />
      ) : null}

      {groupedRelatedTitles?.movie.length ? (
        <MediaCarousel
          title={`${relatedTitles!.title} · Movies`}
          items={groupedRelatedTitles.movie}
          subtle
          libraryActions={{
            recordsById: libraryRecordsById,
            onToggleFavourite,
            onToggleWishlist,
            onToggleConsumed,
            onToggleAbandoned,
          }}
        />
      ) : null}

      {groupedRelatedTitles?.game.length ? (
        <MediaCarousel
          title={`${relatedTitles!.title} · Games`}
          items={groupedRelatedTitles.game}
          subtle
          libraryActions={{
            recordsById: libraryRecordsById,
            onToggleFavourite,
            onToggleWishlist,
            onToggleConsumed,
            onToggleAbandoned,
          }}
        />
      ) : null}

      {enhancements.cast.length > 0 ? (
        <BodyCard>
          <SectionTitle>{t('details.cast')}</SectionTitle>
          <Box sx={{ mt: 2 }}>
            <CastSection
              cast={enhancements.cast}
              groups={(enhancements.castGroups ?? []).filter((group) => group.key === 'seriesRecurring')}
            />
          </Box>
        </BodyCard>
      ) : null}
    </>
  )
}

const DetailsEnhancementsFallback = () => (
  <>
    <BodyCard>
      <Skeleton variant="text" width={180} height={32} />
      <Skeleton variant="rounded" height={78} sx={{ mt: 2, borderRadius: '18px' }} />
    </BodyCard>
    <BodyCard>
      <Skeleton variant="text" width={200} height={32} />
      <Skeleton variant="rounded" height={260} sx={{ mt: 2, borderRadius: '22px' }} />
    </BodyCard>
  </>
)

const getEpisodeDisplayRating = (episode: SeasonDetails['episodes'][number]) => {
  const imdbSecondary = episode.secondaryRatings.find((rating) => rating.source === 'IMDb')

  if (imdbSecondary) {
    return imdbSecondary
  }

  if (episode.rating != null) {
    return {
      source: 'IMDb',
      value: episode.rating,
      scale: episode.ratingScale,
    }
  }

  return null
}

const SeriesEpisodeRatingsMatrix = ({
  media,
}: {
  media: MediaDetails
}) => {
  const { t } = useTranslation()
  const discoveryLanguage = useDiscoveryLanguage()
  const navigate = useNavigate()
  const mainSeasons = useMemo(
    () => media.seasons.filter((season) => !season.isSpecial && season.episodeCount > 0),
    [media.seasons],
  )
  const seasonQueries = useQueries({
    queries: mainSeasons.map((season) => ({
      queryKey: ['season', media.provider, media.mediaType, media.sourceId, season.seasonNumber, discoveryLanguage],
      queryFn: () => fetchSeasonDetails(media.provider, media.mediaType, media.sourceId, season.seasonNumber),
      staleTime: 1000 * 60 * 15,
      gcTime: 1000 * 60 * 45,
      refetchOnMount: false,
      refetchOnReconnect: false,
    })),
  })
  const loadedSeasons = seasonQueries
    .map((query) => query.data ?? null)
    .filter((season): season is SeasonDetails => season !== null)
  const isStillLoading = seasonQueries.some((query) => query.isLoading)
  const hasAnyData = loadedSeasons.length > 0

  if (mainSeasons.length === 0) {
    return null
  }

  if (!hasAnyData && isStillLoading) {
    return (
      <EpisodeRatingsCard>
        <Skeleton variant="text" width={220} height={30} />
        <Skeleton variant="rounded" height={186} sx={{ mt: 2, borderRadius: '22px' }} />
      </EpisodeRatingsCard>
    )
  }

  if (!hasAnyData) {
    return null
  }

  return (
    <EpisodeRatingsCard>
      <SectionTitle>{t('details.episodeRatingsTitle')}</SectionTitle>
      <EpisodeRatingsHint>{t('details.episodeRatingsHint')}</EpisodeRatingsHint>

      <EpisodeRatingsLayout>
        <EpisodeRatingsSeasonColumn>
          {loadedSeasons.map((season) => (
            <EpisodeRatingsSeasonRow key={season.seasonNumber}>
              <EpisodeRatingsSeasonMeta>
                <EpisodeRatingsSeasonLabel>{`S${String(season.seasonNumber).padStart(2, '0')}`}</EpisodeRatingsSeasonLabel>
                <EpisodeRatingsSeasonEpisodes>
                  {t('details.episodeRatingsEpisodes', { count: season.episodes.length })}
                </EpisodeRatingsSeasonEpisodes>
                {season.rating != null ? (
                  <Box sx={{ width: 'fit-content' }}>
                    <RatingBadge
                      value={season.rating}
                      scale={season.ratingScale}
                      source={season.ratingSource}
                      size="small"
                    />
                  </Box>
                ) : null}
              </EpisodeRatingsSeasonMeta>
            </EpisodeRatingsSeasonRow>
          ))}
        </EpisodeRatingsSeasonColumn>

        <EpisodeRatingsViewport>
          <EpisodeRatingsScroller>
            <EpisodeRatingsEpisodesColumn>
              {loadedSeasons.map((season) => (
                <EpisodeRatingsEpisodeRow key={season.seasonNumber}>
                  <EpisodeRatingsRowGrid>
                    {season.episodes.map((episode) => {
                      const rating = getEpisodeDisplayRating(episode)
                      const tone = rating ? getRatingTone(rating.value, rating.scale) : getRatingTone(0, 10)
                      const isReleased = !episode.airDate || episode.airDate <= new Date().toISOString().slice(0, 10)
                      const shortLabel = `E${String(
                        episode.episodeNumber,
                      ).padStart(2, '0')}`
                      const fullLabel = `S${String(season.seasonNumber).padStart(2, '0')}E${String(
                        episode.episodeNumber,
                      ).padStart(2, '0')}`

                      return (
                        <Tooltip
                          key={`${season.seasonNumber}-${episode.episodeNumber}`}
                          title={`${fullLabel} · ${episode.name}${rating ? ` · IMDb ${rating.value.toFixed(1)}` : ''}`}
                        >
                          <EpisodeRatingsCell
                            type="button"
                            toneBackground={
                              rating
                                ? tone.background
                                : 'rgba(255,255,255,0.04)'
                            }
                            toneBorder={
                              rating
                                ? tone.border
                                : 'rgba(255,255,255,0.1)'
                            }
                            toneColor={
                              rating
                                ? tone.color
                                : 'rgba(232,236,243,0.72)'
                            }
                            dimmed={!isReleased}
                            onClick={() => {
                              void navigate({
                                to: '/title/$provider/$mediaType/$sourceId/season/$seasonNumber/episode/$episodeNumber',
                                params: {
                                  provider: media.provider,
                                  mediaType: media.mediaType,
                                  sourceId: media.sourceId,
                                  seasonNumber: String(season.seasonNumber),
                                  episodeNumber: String(episode.episodeNumber),
                                },
                              })
                            }}
                          >
                            <EpisodeRatingsCellLabel>{shortLabel}</EpisodeRatingsCellLabel>
                            <EpisodeRatingsCellValue>
                              {rating ? rating.value.toFixed(1) : t('details.episodeRatingsEmpty')}
                            </EpisodeRatingsCellValue>
                          </EpisodeRatingsCell>
                        </Tooltip>
                      )
                    })}
                  </EpisodeRatingsRowGrid>
                </EpisodeRatingsEpisodeRow>
              ))}
            </EpisodeRatingsEpisodesColumn>
          </EpisodeRatingsScroller>
        </EpisodeRatingsViewport>
      </EpisodeRatingsLayout>
    </EpisodeRatingsCard>
  )
}

const DetailsHeroSignals = ({
  provider,
  mediaType,
  sourceId,
}: {
  provider: CatalogProvider
  mediaType: MediaType
  sourceId: string
}) => {
  const { t } = useTranslation()
  const enhancementsQuery = useMediaDetailsEnhancementsSuspenseQuery(provider, mediaType, sourceId)
  const enhancements = enhancementsQuery.data

  return (
    <>
      {enhancements.warnings.length > 0 ? (
        <SignalBanner
          title={t('details.caution')}
          messages={enhancements.warnings}
          tone="caution"
        />
      ) : null}

      {enhancements.highlights.length > 0 ? (
        <SignalBanner
          title={t('details.ukraineMentioned')}
          messages={enhancements.highlights}
          tone="celebration"
        />
      ) : null}
    </>
  )
}

const TrailerCard = ({
  title,
  titleLabel,
  trailerSources,
  openTrailerLabel,
}: {
  title: string
  titleLabel: string
  trailerSources: TrailerSource[]
  openTrailerLabel: string
}) => {
  const [activeTrailerIndex, setActiveTrailerIndex] = useState(0)
  const activeTrailer = trailerSources[activeTrailerIndex] ?? null

  if (!activeTrailer) {
    return null
  }

  return (
    <BodyCard>
      <SectionTitle>{titleLabel}</SectionTitle>
      <Box
        sx={{
          mt: 2,
          overflow: 'hidden',
          borderRadius: '22px',
          border: '1px solid rgba(255,255,255,0.08)',
          aspectRatio: '16 / 9',
          background: 'rgba(255,255,255,0.03)',
        }}
      >
        <Box
          component="iframe"
          src={activeTrailer.embedUrl}
          title={`${title} trailer`}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          onError={() => {
            setActiveTrailerIndex((current) =>
              current + 1 < trailerSources.length ? current + 1 : current,
            )
          }}
          sx={{
            width: '100%',
            height: '100%',
            border: 0,
          }}
        />
      </Box>
      <Typography
        component="a"
        href={activeTrailer.watchUrl}
        target="_blank"
        rel="noreferrer"
        sx={{
          mt: 1.25,
          alignSelf: 'flex-start',
          color: 'rgba(255,190,146,0.88)',
          fontSize: '0.76rem',
          fontWeight: 700,
          textDecoration: 'none',
        }}
      >
        {openTrailerLabel}
      </Typography>
    </BodyCard>
  )
}

const TrailerCardSkeleton = ({
  titleLabel,
}: {
  titleLabel: string
}) => (
  <BodyCard>
    <SectionTitle>{titleLabel}</SectionTitle>
    <Skeleton variant="rounded" height={220} sx={{ mt: 2, borderRadius: '22px' }} />
    <Skeleton variant="text" width={156} sx={{ mt: 1.1 }} />
  </BodyCard>
)

const DetailsPageShellFallback = () => (
  <PageRoot>
    <Content>
      <HeroCard>
        <HeroRow>
          <Skeleton variant="rounded" width={220} height={320} sx={{ borderRadius: '26px' }} />
          <HeroContent>
            <Skeleton variant="text" width={120} height={24} />
            <Skeleton variant="text" width="52%" height={72} sx={{ mt: 1 }} />
            <Skeleton variant="text" width="30%" height={32} sx={{ mt: 1 }} />
            <Skeleton variant="rounded" width="100%" height={110} sx={{ mt: 2, borderRadius: '22px' }} />
            <Skeleton variant="rounded" width={280} height={48} sx={{ mt: 2, borderRadius: '16px' }} />
          </HeroContent>
        </HeroRow>
      </HeroCard>

      <BodyGrid>
        <BodyCard>
          <Skeleton variant="text" width={180} height={30} />
          <Skeleton variant="rounded" width="100%" height={220} sx={{ mt: 2, borderRadius: '22px' }} />
        </BodyCard>
        <ActionsCard>
          <Skeleton variant="text" width={120} height={28} />
          <Skeleton variant="rounded" width="100%" height={144} sx={{ mt: 2, borderRadius: '18px' }} />
        </ActionsCard>
      </BodyGrid>
    </Content>
  </PageRoot>
)

const isProvider = (value: string): value is CatalogProvider => value === 'tmdb' || value === 'rawg'
const isMediaType = (value: string): value is MediaType =>
  value === 'movie' || value === 'tv' || value === 'game'

const getStatusPresentation = (status: string) => {
  const normalized = status.toLowerCase()

  if (normalized.includes('returning') || normalized.includes('continuing') || normalized.includes('in production')) {
    return {
      icon: <CheckCircleRoundedIcon sx={{ fontSize: 16 }} />,
      color: 'rgba(112, 241, 159, 0.96)',
      background: 'rgba(69, 177, 104, 0.16)',
    }
  }

  if (normalized.includes('canceled') || normalized.includes('cancelled')) {
    return {
      icon: <DoNotDisturbAltRoundedIcon sx={{ fontSize: 16 }} />,
      color: 'rgba(255, 232, 232, 0.98)',
      background: 'rgba(192, 42, 63, 0.28)',
    }
  }

  if (normalized.includes('ended')) {
    return {
      icon: <FlagCircleRoundedIcon sx={{ fontSize: 16 }} />,
      color: 'rgba(255, 228, 182, 0.98)',
      background: 'rgba(154, 101, 24, 0.22)',
    }
  }

  return {
    icon: <ScheduleRoundedIcon sx={{ fontSize: 16 }} />,
    color: 'rgba(171, 213, 255, 0.96)',
    background: 'rgba(67, 116, 186, 0.18)',
  }
}

const getLiveSeriesConsumed = (
  seasons: MediaDetails['seasons'],
  userRecord: UserMediaRecord | null | undefined,
) => {
  const today = new Date().toISOString().slice(0, 10)
  const releasedSeasons = seasons.filter(
    (season) => !season.isSpecial && Boolean(season.airDate && season.airDate <= today),
  )

  if (releasedSeasons.length === 0) {
    return false
  }

  return releasedSeasons.every((season) => {
    const storedSeason = userRecord?.seasons?.[String(season.seasonNumber)]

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

export const DetailsPage = () => {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const navigate = useNavigate()
  const { provider, mediaType, sourceId } = useParams({
    from: '/title/$provider/$mediaType/$sourceId',
  })
  const hasValidParams = isProvider(provider) && isMediaType(mediaType)
  const safeProvider: CatalogProvider = hasValidParams ? provider : 'tmdb'
  const safeMediaType: MediaType = hasValidParams ? mediaType : 'movie'
  const { data, isLoading, isError } = useMediaShellDetailsQuery(
    safeProvider,
    safeMediaType,
    sourceId,
    isAuthResolved && Boolean(user) && hasValidParams,
  )
  const fullDetailsQuery = useMediaDetailsQuery(
    safeProvider,
    safeMediaType,
    sourceId,
    isAuthResolved && Boolean(user) && hasValidParams,
  )
  const userRecordQuery = useUserMediaRecordQuery(
    user?.uid ?? null,
    safeProvider,
    safeMediaType,
    sourceId,
  )
  const libraryQuery = useUserLibraryQuery(user?.uid ?? null)
  const toggleWishlistMutation = useToggleWishlistMutation(user?.uid ?? null)
  const toggleFavouriteMutation = useToggleFavouriteMutation(user?.uid ?? null)
  const toggleAbandonedMutation = useToggleAbandonedMutation(user?.uid ?? null)
  const toggleConsumedMutation = useToggleConsumedMutation(user?.uid ?? null)
  const toggleSeasonMutation = useToggleSeasonWatchedMutation(user?.uid ?? null)
  const incrementReplayMutation = useIncrementReplayMutation(user?.uid ?? null)
  const decrementConsumedMutation = useDecrementConsumedMutation(user?.uid ?? null)
  const friendsQuery = useFriendsQuery(user?.uid ?? null)
  const recommendMutation = useRecommendToFriendMutation(user)
  const [isRecommendOpen, setIsRecommendOpen] = useState(false)
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false)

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

  if (!hasValidParams) {
    return <Navigate to="/" />
  }

  if (isLoading || !data) {
    return <DetailsPageShellFallback />
  }

  if (isError) {
    return (
      <PageState>
        <Typography>{t('details.error')}</Typography>
      </PageState>
    )
  }

  const userRecord = userRecordQuery.data
  const resolvedData = fullDetailsQuery.data ?? data
  const libraryRecordsById = new Map((libraryQuery.data ?? []).map((item) => [item.id, item]))
  const resolvedUserRecord =
    userRecord ??
    libraryRecordsById.get(`${resolvedData.provider}_${resolvedData.mediaType}_${resolvedData.sourceId}`) ??
    null
  const liveConsumed =
    resolvedData.mediaType === 'tv'
      ? getLiveSeriesConsumed(resolvedData.seasons, resolvedUserRecord)
      : Boolean(resolvedUserRecord?.consumed)
  const consumeLabel =
    resolvedData.mediaType === 'game'
      ? liveConsumed
        ? t('details.actions.markUnplayed')
        : t('details.actions.markPlayed')
      : liveConsumed
        ? t('details.actions.markUnwatched')
        : t('details.actions.markWatched')

  const replayLabel =
    data.mediaType === 'game'
      ? t('details.actions.replayGame')
      : t('details.actions.rewatchTitle')
  const favouriteLabel = resolvedUserRecord?.isFavourite
    ? t('details.actions.removeFavourite')
    : t('details.actions.favourite')
  const wishlistLabel = resolvedUserRecord?.isWishlisted
    ? t('details.actions.removeWishlist')
    : t('details.actions.wishlist')
  const abandonedLabel = resolvedUserRecord?.abandoned
    ? t('details.actions.restoreSeries')
    : t('details.actions.abandonSeries')
  const canTrackConsumption = resolvedData.released && Boolean(resolvedUserRecord?.isFavourite)
  const backdropUrl = resolvedData.backdropUrl === resolvedData.imageUrl ? null : resolvedData.backdropUrl
  const shouldClampDescription = resolvedData.description.length > 320
  const trailerSources = resolvedData.trailerSources ?? []

  return (
    <PageRoot>
      <Content>
        <HeroRow>
          <DetailsBackButton
            title={t('details.back')}
            onBack={() => {
              if (window.history.length > 1) {
                window.history.back()
                return
              }

              void navigate({ to: '/' })
            }}
          />

          <HeroCard>
            <Backdrop imageUrl={backdropUrl}>
              <HeroContent>
                {resolvedData.imageUrl ? (
                  <Poster src={resolvedData.imageUrl} alt={resolvedData.title} />
                ) : (
                  <PosterFallback aria-hidden="true" />
                )}

                <div>
                  <HeroEyebrow>{resolvedData.watchLabel ?? resolvedData.year ?? ''}</HeroEyebrow>
                  <HeroTitle>{resolvedData.title}</HeroTitle>
                  {resolvedData.tagline ? <HeroTagline>{resolvedData.tagline}</HeroTagline> : null}

                  <MetaRow>
                    {resolvedData.year ? (
                      <MetaChip label={t('details.yearValue', { value: resolvedData.year })} />
                    ) : null}
                    {resolvedData.rating ? (
                      <RatingsRow
                        primaryRating={resolvedData.rating}
                        primaryScale={resolvedData.ratingScale}
                        primarySource={resolvedData.ratingSource}
                        secondaryRatings={resolvedData.secondaryRatings}
                      />
                    ) : null}
                    {resolvedData.runtime ? (
                      <MetaChip label={t('details.runtimeValue', { value: resolvedData.runtime })} />
                    ) : null}
                    {resolvedData.mediaType === 'game' && resolvedData.platforms.length > 0 ? (
                      <Box sx={{ width: '100%', mt: 0.5 }}>
                        <GamePlatformBadges platforms={resolvedData.platforms} />
                      </Box>
                    ) : null}
                    {resolvedData.genres.map((genre) => (
                      <MetaChip
                        key={genre}
                        label={genre}
                        onClick={() => {
                          void navigate({
                            to: '/search/$query',
                            params: { query: `genre:${genre}` },
                          })
                        }}
                        sx={{ cursor: 'pointer' }}
                      />
                    ))}
                  </MetaRow>

                  <ActionsCard sx={{ mt: 3 }}>
                    <SectionTitle>{t('details.actions.title')}</SectionTitle>
                    <ActionsRow>
                      {resolvedData.released ? (
                        <Tooltip title={favouriteLabel}>
                          <ActionButton
                            active={userRecord?.isFavourite}
                            disabled={toggleFavouriteMutation.isPending}
                            onClick={(event) => {
                              event.preventDefault()
                              event.stopPropagation()
                              void toggleFavouriteMutation.mutateAsync(resolvedData)
                            }}
                          >
                            {toggleFavouriteMutation.isPending ? <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} /> : <RssFeedRoundedIcon />}
                          </ActionButton>
                        </Tooltip>
                      ) : (
                        <Tooltip title={wishlistLabel}>
                          <ActionButton
                            active={userRecord?.isWishlisted}
                            disabled={toggleWishlistMutation.isPending}
                            onClick={(event) => {
                              event.preventDefault()
                              event.stopPropagation()
                              void toggleWishlistMutation.mutateAsync(resolvedData)
                            }}
                          >
                            {toggleWishlistMutation.isPending ? <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} /> : <BookmarkRoundedIcon />}
                          </ActionButton>
                        </Tooltip>
                      )}

                      {canTrackConsumption ? (
                        <Tooltip title={consumeLabel}>
                          <ActionButton
                            active={liveConsumed}
                            disabled={toggleConsumedMutation.isPending}
                            onClick={(event) => {
                              event.preventDefault()
                              event.stopPropagation()
                              void toggleConsumedMutation.mutateAsync(resolvedData)
                            }}
                          >
                            {toggleConsumedMutation.isPending ? <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} /> : <TaskAltRoundedIcon />}
                          </ActionButton>
                        </Tooltip>
                      ) : null}

                      {resolvedData.mediaType === 'tv' && resolvedData.released && resolvedUserRecord?.isFavourite ? (
                        <Tooltip title={abandonedLabel}>
                          <ActionButton
                            active={resolvedUserRecord?.abandoned}
                            tone="danger"
                            disabled={toggleAbandonedMutation.isPending}
                            onClick={(event) => {
                              event.preventDefault()
                              event.stopPropagation()
                              void toggleAbandonedMutation.mutateAsync(resolvedData)
                            }}
                          >
                            {toggleAbandonedMutation.isPending ? <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} /> : <BlockRoundedIcon />}
                          </ActionButton>
                        </Tooltip>
                      ) : null}

                      {resolvedUserRecord?.consumed || (resolvedUserRecord?.consumeCount ?? 0) > 0 ? (
                        <Tooltip title={replayLabel}>
                          <ActionButton
                            disabled={incrementReplayMutation.isPending}
                            onClick={(event) => {
                              event.preventDefault()
                              event.stopPropagation()
                              void incrementReplayMutation.mutateAsync(resolvedData)
                            }}
                          >
                            {incrementReplayMutation.isPending ? <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} /> : <ReplayRoundedIcon />}
                          </ActionButton>
                        </Tooltip>
                      ) : null}

                      {(friendsQuery.data?.length ?? 0) > 0 ? (
                        <Tooltip title={t('friends.recommendAction')}>
                          <ActionButton
                            onClick={() => {
                              setIsRecommendOpen(true)
                            }}
                          >
                            <ShareRoundedIcon />
                          </ActionButton>
                        </Tooltip>
                      ) : null}

                      {resolvedUserRecord?.consumeCount ? (
                        <Typography color="text.secondary">
                          {t('details.consumeCount', {
                            count: resolvedUserRecord.consumeCount,
                          })}
                        </Typography>
                      ) : null}

                      {(resolvedUserRecord?.consumeCount ?? 0) > 1 ? (
                        <Tooltip title={t('details.actions.decreaseConsumed')}>
                          <ActionButton
                            disabled={decrementConsumedMutation.isPending}
                            onClick={(event) => {
                              event.preventDefault()
                              event.stopPropagation()
                              void decrementConsumedMutation.mutateAsync(resolvedData)
                            }}
                          >
                            {decrementConsumedMutation.isPending ? <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} /> : <RemoveCircleOutlineRoundedIcon />}
                          </ActionButton>
                        </Tooltip>
                      ) : null}
                    </ActionsRow>
                  </ActionsCard>
                </div>
              </HeroContent>
          </Backdrop>
        </HeroCard>
        </HeroRow>

        <Suspense fallback={null}>
          <DetailsHeroSignals
            provider={safeProvider}
            mediaType={safeMediaType}
            sourceId={sourceId}
          />
        </Suspense>

        <BodyGrid>
          <BodyCard>
            <SectionTitle>{t('details.about')}</SectionTitle>
            <BodyText
              sx={
                shouldClampDescription
                  ? {
                      display: '-webkit-box',
                      overflow: 'hidden',
                      WebkitLineClamp: 5,
                      WebkitBoxOrient: 'vertical',
                    }
                  : undefined
              }
            >
              {resolvedData.description || t('details.noDescription')}
            </BodyText>
            {shouldClampDescription ? (
              <Typography
                component="button"
                onClick={() => {
                  setIsDescriptionOpen(true)
                }}
                sx={{
                  mt: 1.5,
                  p: 0,
                  border: 0,
                  background: 'transparent',
                  color: 'rgba(255,190,146,0.88)',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {t('search.seeAll')}
              </Typography>
            ) : null}
          </BodyCard>

          <BodyCard>
            <SectionTitle>{t('details.quickFacts')}</SectionTitle>
            <FactList>
              {resolvedData.metadata.map((fact) => (
                <FactRow key={`${fact.labelKey}-${fact.value}`}>
                  <FactLabel>{t(`details.metadata.${fact.labelKey}`)}</FactLabel>
                  <FactValue>
                    {(fact.labelKey === 'network' || fact.labelKey === 'studio') &&
                    (fact.logos?.length ?? 0) > 0 ? (
                      <FactLogoRow>
                        {fact.logos?.map((logo) => {
                          const content = (
                            <Tooltip key={`${fact.labelKey}-${logo.label}`} title={logo.label}>
                              <span>
                                <FactLogoImage src={logo.imageUrl} alt={logo.label} loading="lazy" />
                              </span>
                            </Tooltip>
                          )

                          return logo.href ? (
                            <FactLogoLink
                              key={`${fact.labelKey}-${logo.label}`}
                              href={logo.href}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {content}
                            </FactLogoLink>
                          ) : (
                            <FactLogoLink
                              key={`${fact.labelKey}-${logo.label}`}
                              as="span"
                            >
                              {content}
                            </FactLogoLink>
                          )
                        })}
                      </FactLogoRow>
                    ) : (fact.labelKey === 'network' || fact.labelKey === 'studio') && resolvedData.watchLink ? (
                      <a href={resolvedData.watchLink} target="_blank" rel="noreferrer">
                        {fact.value}
                      </a>
                    ) : fact.labelKey === 'status' ? (
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.8,
                          px: 1.1,
                          py: 0.55,
                          borderRadius: '999px',
                          background: getStatusPresentation(fact.value).background,
                          color: getStatusPresentation(fact.value).color,
                          border: '1px solid rgba(255,255,255,0.08)',
                        }}
                      >
                        {getStatusPresentation(fact.value).icon}
                        <span>{fact.value}</span>
                      </Box>
                    ) : (
                      fact.value
                    )}
                  </FactValue>
                </FactRow>
              ))}
            </FactList>
          </BodyCard>

          {trailerSources.length > 0 ? (
            <TrailerCard
              key={`${resolvedData.provider}:${resolvedData.mediaType}:${resolvedData.sourceId}`}
              title={resolvedData.title}
              titleLabel={t('details.trailer')}
              trailerSources={trailerSources}
              openTrailerLabel={t('details.openTrailerExternally')}
            />
          ) : fullDetailsQuery.isLoading ? (
            <TrailerCardSkeleton titleLabel={t('details.trailer')} />
          ) : resolvedData.trailerUrl ? (
            <BodyCard>
              <SectionTitle>{t('details.trailer')}</SectionTitle>
              <Box
                sx={{
                  mt: 2,
                  overflow: 'hidden',
                  borderRadius: '22px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  aspectRatio: '16 / 9',
                  background: 'rgba(255,255,255,0.03)',
                }}
              >
                <Box
                  component="iframe"
                  src={resolvedData.trailerUrl}
                  title={`${resolvedData.title} trailer`}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  sx={{
                    width: '100%',
                    height: '100%',
                    border: 0,
                  }}
                />
              </Box>
            </BodyCard>
          ) : null}
        </BodyGrid>

        {resolvedData.mediaType === 'game' && resolvedData.developerName ? (
          <BodyCard>
            <SectionTitle>{t('details.gameDeveloper')}</SectionTitle>
            <DeveloperIdentity>
              {resolvedData.developerIconUrl ? (
                <DeveloperIcon src={resolvedData.developerIconUrl} alt={resolvedData.developerName} />
              ) : null}
              <Typography>{resolvedData.developerName}</Typography>
            </DeveloperIdentity>
          </BodyCard>
        ) : null}

        {resolvedData.mediaType === 'tv' && resolvedData.seasons.some((season) => !season.isSpecial) ? (
          <BodyCard>
            <SectionTitle>{t('details.seasonsTitle')}</SectionTitle>
            <SeasonsGrid sx={{ mt: 2 }}>
              {resolvedData.seasons.filter((season) => !season.isSpecial).map((season) => {
                const seasonReleased =
                  season.airDate ? season.airDate <= new Date().toISOString().slice(0, 10) : false
                const normalizedSeasonTitle = normalizeSeasonCardText(season.name)
                const normalizedSeasonOverview = normalizeSeasonCardText(season.overview)
                const storedSeason =
                  resolvedUserRecord?.seasons?.[String(season.seasonNumber)] ??
                  (resolvedUserRecord?.consumed && seasonReleased
                    ? {
                        watched: true,
                      }
                    : null)
                const seasonCardItem = {
                  id: `${data.sourceId}-season-${season.seasonNumber}`,
                  sourceId: resolvedData.sourceId,
                  provider: resolvedData.provider,
                  mediaType: resolvedData.mediaType,
                  title: season.isSpecial ? t('details.specialsTitle') : season.name,
                  popularity: null,
                  year: season.year,
                  releaseDate: season.airDate,
                  released: season.airDate ? season.airDate <= new Date().toISOString().slice(0, 10) : false,
                  runtimeMinutes: null,
                  rating: season.rating,
                  ratingScale: season.ratingScale,
                  ratingSource: season.ratingSource,
                  secondaryRatings: season.secondaryRatings,
                  imageUrl: season.imageUrl ?? season.fallbackImageUrl,
                  metaLabel: `${season.episodeCount} ${t('details.metadata.episodes').toLowerCase()}`,
                  description:
                    normalizedSeasonOverview.length > 0 &&
                    !normalizedSeasonOverview.startsWith(normalizedSeasonTitle) &&
                    !normalizedSeasonTitle.startsWith(normalizedSeasonOverview)
                      ? season.overview
                      : season.isSpecial
                        ? t('details.specialsDescription')
                        : '',
                  platforms: [],
                }

                return (
                  <MediaCard
                    key={season.seasonNumber}
                    item={seasonCardItem}
                    eyebrow={season.isSpecial ? t('details.specialsTitle') : season.name}
                    hideTitle
                    quickActions={{
                      isFavourite: Boolean(resolvedUserRecord?.isFavourite),
                      isWishlisted: false,
                      isConsumed: seasonReleased ? (storedSeason?.watched ?? false) : false,
                      onToggleConsumed: resolvedUserRecord?.isFavourite && seasonReleased
                        ? () => {
                            void fetchSeasonDetails(
                              resolvedData.provider,
                              'tv',
                              resolvedData.sourceId,
                              season.seasonNumber,
                            )
                              .then((seasonDetails) =>
                                toggleSeasonMutation.mutateAsync({
                                  media: resolvedData,
                                  season: seasonDetails,
                                }),
                              )
                              .catch(() => undefined)
                          }
                        : undefined,
                    }}
                    ariaLabel={
                      t('details.seasonNumber', { value: season.seasonNumber })
                    }
                    muted={!seasonReleased}
                    onClick={() => {
                      void navigate({
                        to: '/title/$provider/$mediaType/$sourceId/season/$seasonNumber',
                        params: {
                          provider: resolvedData.provider,
                          mediaType: resolvedData.mediaType,
                          sourceId: resolvedData.sourceId,
                          seasonNumber: String(season.seasonNumber),
                        },
                      })
                    }}
                  />
                )
              })}
            </SeasonsGrid>
          </BodyCard>
        ) : null}

        <Suspense fallback={<DetailsEnhancementsFallback />}>
          <DetailsEnhancementsContent
            provider={safeProvider}
            mediaType={safeMediaType}
            sourceId={sourceId}
            libraryRecordsById={libraryRecordsById}
            storageKey={`rf-warning:title:${data.provider}:${data.mediaType}:${data.sourceId}`}
            onDeclineWarning={() => {
              if (window.history.length > 1) {
                window.history.back()
                return
              }

              void navigate({ to: '/' })
            }}
            onToggleFavourite={(media) => {
              void toggleFavouriteMutation.mutateAsync(media)
            }}
            onToggleWishlist={(media) => {
              void toggleWishlistMutation.mutateAsync(media)
            }}
            onToggleConsumed={(media) => {
              void toggleConsumedMutation.mutateAsync(media)
            }}
            onToggleAbandoned={(media) => {
              void toggleAbandonedMutation.mutateAsync(media)
            }}
          />
        </Suspense>

        {resolvedData.mediaType === 'tv' ? (
          <SeriesEpisodeRatingsMatrix media={resolvedData} />
        ) : null}

        <InfoDrawer
          open={isDescriptionOpen}
          onClose={() => {
            setIsDescriptionOpen(false)
          }}
          title={resolvedData.title}
          description={resolvedData.description || t('details.noDescription')}
          imageUrl={resolvedData.backdropUrl ?? resolvedData.imageUrl}
          eyebrow={resolvedData.watchLabel ?? resolvedData.year}
        />

        <InfoDrawer
          open={isRecommendOpen}
          onClose={() => {
            setIsRecommendOpen(false)
          }}
          title={t('friends.recommendDialogTitle')}
          description={t('friends.description')}
          imageUrl={resolvedData.backdropUrl ?? resolvedData.imageUrl}
          eyebrow={resolvedData.title}
        >
          {(friendsQuery.data ?? []).map((friend) => (
            <ActionButton
              key={friend.uid}
              onClick={() => {
                void recommendMutation.mutateAsync({ friend, media: resolvedData })
                setIsRecommendOpen(false)
              }}
              sx={{
                width: '100%',
                height: 'auto',
                borderRadius: '18px',
                justifyContent: 'flex-start',
                padding: '14px 16px',
                gap: 1.5,
              }}
            >
              <Typography sx={{ fontWeight: 700 }}>{friend.displayName}</Typography>
            </ActionButton>
          ))}
        </InfoDrawer>
      </Content>
    </PageRoot>
  )
}
