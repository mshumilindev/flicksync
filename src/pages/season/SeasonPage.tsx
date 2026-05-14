import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded'
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded'
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded'
import TvRoundedIcon from '@mui/icons-material/TvRounded'
import { Box, CircularProgress, Skeleton, Typography } from '@mui/material'
import { Navigate, useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useMediaDetailsQuery, useSeasonDetailsQuery } from '@/features/discover/queries'
import type { CatalogProvider, MediaType } from '@/features/discover/types'
import {
  useIncrementEpisodeReplayMutation,
  useIncrementSeasonReplayMutation,
  useDecrementEpisodeReplayMutation,
  useDecrementSeasonReplayMutation,
  useToggleEpisodeWatchedMutation,
  useToggleSeasonWatchedMutation,
  useUserMediaRecordQuery,
} from '@/features/library/queries'
import { useAuthStore } from '@/lib/store/authStore'
import { Button } from '@/shared/ui/Button'
import {
  ActionTooltip,
  ActionsRow,
  Content,
  Description,
  EpisodeCard,
  EpisodeCardActions,
  EpisodeGrid,
  Eyebrow,
  HeaderCard,
  HeaderLayout,
  PageRoot,
  PageState,
  SeasonImage,
  SeasonImageFallback,
  StatusButton,
  Title,
} from '@/pages/season/SeasonPage.styles'
import { MediaCard } from '@/shared/ui/media/MediaCard'
import { CastSection } from '@/shared/ui/cast/CastSection'
import { DetailsBackButton } from '@/shared/ui/details/DetailsBackButton'
import { DetailsShortcutButton } from '@/shared/ui/details/DetailsShortcutButton'
import { getSensitiveContentStorageKey } from '@/shared/ui/notices/useSensitiveContentGate'
import { InfoDrawer } from '@/shared/ui/overlays/InfoDrawer'
import { RussianContentPrompt } from '@/shared/ui/notices/RussianContentPrompt'
import { SignalBanner } from '@/shared/ui/notices/SignalBanner'
import { RatingsRow } from '@/shared/ui/ratings/RatingsRow'

const isProvider = (value: string): value is CatalogProvider => value === 'tmdb' || value === 'rawg'
const isMediaType = (value: string): value is MediaType =>
  value === 'movie' || value === 'tv' || value === 'game'

const formatCardDate = (value: string | null) => {
  if (!value) {
    return null
  }

  const [year, month, day] = value.split('-')

  if (!year || !month || !day) {
    return value
  }

  return `${day}.${month}.${year}`
}

export const SeasonPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false)
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const { provider, mediaType, sourceId, seasonNumber } = useParams({
    from: '/title/$provider/$mediaType/$sourceId/season/$seasonNumber',
  })

  const hasValidParams =
    isProvider(provider) && isMediaType(mediaType) && mediaType === 'tv'
  const seasonNumberValue = Number(seasonNumber)
  const safeProvider: CatalogProvider = hasValidParams ? provider : 'tmdb'
  const { data: media } = useMediaDetailsQuery(
    safeProvider,
    'tv',
    sourceId,
    isAuthResolved && Boolean(user) && hasValidParams,
  )
  const seasonQuery = useSeasonDetailsQuery(
    safeProvider,
    'tv',
    sourceId,
    seasonNumberValue,
    isAuthResolved && Boolean(user) && hasValidParams && Number.isFinite(seasonNumberValue),
  )
  const userRecordQuery = useUserMediaRecordQuery(
    user?.uid ?? null,
    safeProvider,
    'tv',
    sourceId,
  )
  const toggleSeasonMutation = useToggleSeasonWatchedMutation(user?.uid ?? null)
  const replaySeasonMutation = useIncrementSeasonReplayMutation(user?.uid ?? null)
  const decrementSeasonReplayMutation = useDecrementSeasonReplayMutation(user?.uid ?? null)
  const toggleEpisodeMutation = useToggleEpisodeWatchedMutation(user?.uid ?? null)
  const replayEpisodeMutation = useIncrementEpisodeReplayMutation(user?.uid ?? null)
  const decrementEpisodeReplayMutation = useDecrementEpisodeReplayMutation(user?.uid ?? null)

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

  if (!hasValidParams || !Number.isFinite(seasonNumberValue)) {
    return <Navigate to="/" />
  }

  if (!media || seasonQuery.isLoading) {
    return (
      <PageRoot>
        <Content>
          <HeaderCard>
            <HeaderLayout>
              <Skeleton variant="rounded" width={200} height={300} sx={{ borderRadius: '22px' }} />
              <div>
                <Skeleton variant="text" width={140} height={24} />
                <Skeleton variant="text" width="55%" height={72} sx={{ mt: 1 }} />
                <Skeleton variant="rounded" width={220} height={36} sx={{ mt: 2, borderRadius: '16px' }} />
                <Skeleton variant="rounded" width="100%" height={120} sx={{ mt: 2, borderRadius: '20px' }} />
              </div>
            </HeaderLayout>
          </HeaderCard>

          <EpisodeGrid>
            {Array.from({ length: 6 }, (_, index) => (
              <Box key={index} sx={{ display: 'grid', gap: 1.5 }}>
                <Skeleton variant="rounded" height={340} sx={{ borderRadius: '24px' }} />
                <Skeleton variant="rounded" height={48} sx={{ borderRadius: '16px' }} />
              </Box>
            ))}
          </EpisodeGrid>
        </Content>
      </PageRoot>
    )
  }

  const season = seasonQuery.data
  if (!season) {
    return (
      <PageState>
        <Typography>{t('season.error')}</Typography>
      </PageState>
    )
  }

  const todayIso = new Date().toISOString().slice(0, 10)
  const isSeasonReleased = season.airDate ? season.airDate <= todayIso : false
  const rawStoredSeason = userRecordQuery.data?.seasons?.[String(season.seasonNumber)]
  const storedSeason =
    rawStoredSeason ??
    (userRecordQuery.data?.consumed && isSeasonReleased
      ? {
          seasonNumber: season.seasonNumber,
          name: season.title,
          watched: true,
          watchCount: Math.max(userRecordQuery.data.consumeCount, 1),
          userRating: null,
          episodeCount: season.episodeCount,
          runtimeMinutes: season.episodes.reduce((total, episode) => total + (episode.runtimeMinutes ?? 0), 0),
          airDate: season.airDate,
          episodes: Object.fromEntries(
            season.episodes
              .filter((episode) => (episode.airDate ? episode.airDate <= todayIso : false))
              .map((episode) => [
                String(episode.episodeNumber),
                {
                  episodeNumber: episode.episodeNumber,
                  name: episode.name,
                  watched: true,
                  watchCount: Math.max(userRecordQuery.data?.consumeCount ?? 1, 1),
                  userRating: null,
                  runtimeMinutes: episode.runtimeMinutes,
                  airDate: episode.airDate,
                },
              ]),
          ),
        }
      : null)
  const displayedSeasonProgress = isSeasonReleased
    ? storedSeason
    : storedSeason
      ? {
          ...storedSeason,
          watched: false,
          watchCount: 0,
        }
      : null
  const canTrackSeason = Boolean(userRecordQuery.data?.isFavourite) && isSeasonReleased
  const seasonDescription = season.overview || t('season.noDescription')
  const shouldClampDescription = seasonDescription.length > 260

  return (
    <PageRoot>
      <Content>
        <RussianContentPrompt
          warnings={season.warnings}
          storageKey={getSensitiveContentStorageKey(safeProvider, 'tv', sourceId)}
          onDecline={() => {
            if (window.history.length > 1) {
              window.history.back()
              return
            }

            void navigate({ to: '/' })
          }}
        />

        <Box sx={{ position: 'relative' }}>
          <DetailsBackButton
            title={t('details.back')}
            onBack={() => {
              window.history.back()
            }}
          >
            <DetailsShortcutButton
              title={t('details.navigation.openSeries')}
              onClick={() => {
                void navigate({
                  to: '/title/$provider/$mediaType/$sourceId',
                  params: {
                    provider: safeProvider,
                    mediaType: 'tv',
                    sourceId,
                  },
                })
              }}
            >
              <TvRoundedIcon />
            </DetailsShortcutButton>
          </DetailsBackButton>

          <HeaderCard>
          <HeaderLayout>
            {season.imageUrl ?? season.fallbackImageUrl ? (
              <SeasonImage
                src={(season.imageUrl ?? season.fallbackImageUrl)!}
                alt={season.title}
              />
            ) : (
              <SeasonImageFallback aria-hidden="true" />
            )}

            <div>
              <Eyebrow>{media.title}</Eyebrow>
              <Title>{season.title}</Title>
              {season.rating ? (
                <Box sx={{ mt: 2 }}>
                  <RatingsRow
                    primaryRating={season.rating}
                    primaryScale={season.ratingScale}
                    primarySource={season.ratingSource}
                    secondaryRatings={season.secondaryRatings}
                  />
                </Box>
              ) : null}
              <Description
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
                {seasonDescription}
              </Description>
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

              {media.watchLink && media.watchLabel ? (
                <Button
                  variant="outlined"
                  sx={{ mt: 3, mb: 0.5, width: 'auto', display: 'inline-flex', alignSelf: 'flex-start' }}
                  onClick={() => {
                    window.open(media.watchLink!, '_blank', 'noopener,noreferrer')
                  }}
                >
                  {t('details.availableOn')}: {media.watchLabel}
                </Button>
              ) : null}

              <ActionsRow>
                {canTrackSeason ? (
                  <ActionTooltip
                    title={
                      displayedSeasonProgress?.watched
                        ? t('season.actions.unwatchSeason')
                        : t('season.actions.watchSeason')
                    }
                  >
                    <StatusButton
                      active={displayedSeasonProgress?.watched}
                      tone="season"
                      disabled={toggleSeasonMutation.isPending}
                      onClick={(event) => {
                        event.preventDefault()
                        event.stopPropagation()
                        void toggleSeasonMutation.mutateAsync({ media, season })
                      }}
                    >
                      {toggleSeasonMutation.isPending ? <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} /> : <TaskAltRoundedIcon />}
                    </StatusButton>
                  </ActionTooltip>
                ) : null}

                {canTrackSeason &&
                (displayedSeasonProgress?.watched || (displayedSeasonProgress?.watchCount ?? 0) > 0) ? (
                  <ActionTooltip title={t('season.actions.rewatchSeason')}>
                    <StatusButton
                      tone="season"
                      disabled={replaySeasonMutation.isPending}
                      onClick={(event) => {
                        event.preventDefault()
                        event.stopPropagation()
                        void replaySeasonMutation.mutateAsync({ media, season })
                      }}
                    >
                      {replaySeasonMutation.isPending ? <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} /> : <ReplayRoundedIcon />}
                    </StatusButton>
                  </ActionTooltip>
                ) : null}

                {displayedSeasonProgress?.watchCount ? (
                  <Typography color="text.secondary">
                    {t('season.watchCount', { count: displayedSeasonProgress.watchCount })}
                  </Typography>
                ) : null}

                {canTrackSeason && (displayedSeasonProgress?.watchCount ?? 0) > 1 ? (
                  <ActionTooltip title={t('season.actions.decreaseSeasonReplay')}>
                    <StatusButton
                      tone="season"
                      disabled={decrementSeasonReplayMutation.isPending}
                      onClick={(event) => {
                        event.preventDefault()
                        event.stopPropagation()
                        void decrementSeasonReplayMutation.mutateAsync({ media, season })
                      }}
                    >
                      {decrementSeasonReplayMutation.isPending ? <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} /> : <RemoveCircleOutlineRoundedIcon />}
                    </StatusButton>
                  </ActionTooltip>
                ) : null}
              </ActionsRow>
            </div>
          </HeaderLayout>
          </HeaderCard>
        </Box>

        {season.warnings.length > 0 ? (
          <SignalBanner
            title={t('details.caution')}
            messages={season.warnings}
            tone="caution"
          />
        ) : null}

        {season.highlights.length > 0 ? (
          <SignalBanner
            title={t('details.ukraineMentioned')}
            messages={season.highlights}
            tone="celebration"
          />
        ) : null}

        <EpisodeGrid>
          {season.episodes.map((episode) => {
            const storedEpisode =
              storedSeason?.episodes?.[String(episode.episodeNumber)] ??
              (storedSeason?.watched && Boolean(episode.airDate && episode.airDate <= todayIso)
                ? {
                    episodeNumber: episode.episodeNumber,
                    name: episode.name,
                    watched: true,
                    watchCount: Math.max(storedSeason.watchCount, 1),
                    userRating: null,
                    runtimeMinutes: episode.runtimeMinutes,
                    airDate: episode.airDate,
                  }
                : null)
            const isEpisodeReleased = Boolean(episode.airDate && episode.airDate <= todayIso)
            const displayedEpisodeProgress = isEpisodeReleased
              ? storedEpisode
              : storedEpisode
                ? {
                    ...storedEpisode,
                    watched: false,
                    watchCount: 0,
                  }
                : null
            const episodeCardItem = {
              id: `${media.sourceId}-season-${season.seasonNumber}-episode-${episode.episodeNumber}`,
              sourceId: media.sourceId,
              provider: media.provider,
              mediaType: media.mediaType,
              title: episode.name,
              popularity: null,
              year: episode.year,
              metaLabel: formatCardDate(episode.airDate),
              releaseDate: episode.airDate,
              released: isEpisodeReleased,
              runtimeMinutes: episode.runtimeMinutes,
              rating: episode.rating,
              ratingScale: episode.ratingScale,
              ratingSource: episode.ratingSource,
              secondaryRatings: episode.secondaryRatings,
              imageUrl: episode.fallbackImageUrl,
              description: episode.overview || t('season.noEpisodeDescription'),
              platforms: [],
            }

            return (
              <EpisodeCard key={episode.episodeNumber}>
                <EpisodeCardActions>
                  {isEpisodeReleased &&
                  (displayedEpisodeProgress?.watched || (displayedEpisodeProgress?.watchCount ?? 0) > 0) ? (
                    <ActionTooltip title={t('season.actions.rewatchEpisode')}>
                      <StatusButton
                        tone="episode"
                        disabled={replayEpisodeMutation.isPending}
                        onClick={(event) => {
                          event.preventDefault()
                          event.stopPropagation()
                          void replayEpisodeMutation.mutateAsync({
                            media,
                            season,
                            episodeNumber: episode.episodeNumber,
                          })
                        }}
                      >
                        {replayEpisodeMutation.isPending ? (
                          <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} />
                        ) : (
                          <ReplayRoundedIcon />
                        )}
                      </StatusButton>
                    </ActionTooltip>
                  ) : null}

                  {isEpisodeReleased && (displayedEpisodeProgress?.watchCount ?? 0) > 1 ? (
                    <ActionTooltip title={t('season.actions.decreaseEpisodeReplay')}>
                      <StatusButton
                        tone="episode"
                        disabled={decrementEpisodeReplayMutation.isPending}
                        onClick={(event) => {
                          event.preventDefault()
                          event.stopPropagation()
                          void decrementEpisodeReplayMutation.mutateAsync({
                            media,
                            season,
                            episodeNumber: episode.episodeNumber,
                          })
                        }}
                      >
                        {decrementEpisodeReplayMutation.isPending ? (
                          <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} />
                        ) : (
                          <RemoveCircleOutlineRoundedIcon />
                        )}
                      </StatusButton>
                    </ActionTooltip>
                  ) : null}
                </EpisodeCardActions>

                <MediaCard
                  item={episodeCardItem}
                  quickActions={{
                    isFavourite: canTrackSeason,
                    isWishlisted: false,
                    isConsumed: isEpisodeReleased ? (displayedEpisodeProgress?.watched ?? false) : false,
                    onToggleConsumed: canTrackSeason && isEpisodeReleased
                      ? () => {
                          void toggleEpisodeMutation.mutateAsync({
                            media,
                            season,
                            episodeNumber: episode.episodeNumber,
                          })
                        }
                      : undefined,
                  }}
                  ariaLabel={t('season.episodeNumber', { value: episode.episodeNumber })}
                  eyebrow={t('season.episodeNumber', { value: episode.episodeNumber })}
                  muted={!isEpisodeReleased}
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
                />
              </EpisodeCard>
            )
          })}
        </EpisodeGrid>

        {season.cast.length > 0 ? (
          <HeaderCard>
            <Title sx={{ fontSize: '1.4rem', marginTop: 0 }}>{t('details.cast')}</Title>
            <Box sx={{ mt: 2 }}>
              <CastSection
                cast={season.cast}
                groups={(season.castGroups ?? []).filter((group) => group.key !== 'seasonEpisodeOnly')}
              />
            </Box>
          </HeaderCard>
        ) : null}

        <InfoDrawer
          open={isDescriptionOpen}
          onClose={() => {
            setIsDescriptionOpen(false)
          }}
          title={season.title}
          description={seasonDescription}
          imageUrl={season.imageUrl ?? season.fallbackImageUrl}
          eyebrow={media.title}
        />
      </Content>
    </PageRoot>
  )
}
