import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded'
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded'
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded'
import ViewStreamRoundedIcon from '@mui/icons-material/ViewStreamRounded'
import TvRoundedIcon from '@mui/icons-material/TvRounded'
import { Box, CircularProgress, Skeleton, Typography } from '@mui/material'
import { Navigate, useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useMediaDetailsQuery, useSeasonDetailsQuery } from '@/features/discover/queries'
import type { CatalogProvider } from '@/features/discover/types'
import {
  useDecrementEpisodeReplayMutation,
  useIncrementEpisodeReplayMutation,
  useUserMediaRecordQuery,
  useToggleEpisodeWatchedMutation,
} from '@/features/library/queries'
import { useAuthStore } from '@/lib/store/authStore'
import {
  ActionButton,
  ActionsRow,
  Content,
  Description,
  Eyebrow,
  EpisodeImage,
  EpisodeImageFallback,
  HeroCard,
  HeroBody,
  HeroMedia,
  HeroOverlay,
  PageRoot,
  PageState,
  Title,
} from '@/pages/episode/EpisodePage.styles'
import { Button } from '@/shared/ui/Button'
import { CastSection } from '@/shared/ui/cast/CastSection'
import { RussianContentPrompt } from '@/shared/ui/notices/RussianContentPrompt'
import { SignalBanner } from '@/shared/ui/notices/SignalBanner'
import { DetailsBackButton } from '@/shared/ui/details/DetailsBackButton'
import { DetailsShortcutButton } from '@/shared/ui/details/DetailsShortcutButton'
import { getSensitiveContentStorageKey } from '@/shared/ui/notices/useSensitiveContentGate'
import { InfoDrawer } from '@/shared/ui/overlays/InfoDrawer'
import { RatingsRow } from '@/shared/ui/ratings/RatingsRow'
import { Tooltip } from '@/shared/ui/Tooltip'

const isProvider = (value: string): value is CatalogProvider => value === 'tmdb' || value === 'rawg'

export const EpisodePage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false)
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const { provider, sourceId, seasonNumber, episodeNumber } = useParams({
    from: '/title/$provider/$mediaType/$sourceId/season/$seasonNumber/episode/$episodeNumber',
  })
  const hasValidParams = isProvider(provider)
  const seasonNumberValue = Number(seasonNumber)
  const episodeNumberValue = Number(episodeNumber)
  const mediaQuery = useMediaDetailsQuery(
    hasValidParams ? provider : 'tmdb',
    'tv',
    sourceId,
    isAuthResolved && Boolean(user) && hasValidParams,
  )
  const seasonQuery = useSeasonDetailsQuery(
    hasValidParams ? provider : 'tmdb',
    'tv',
    sourceId,
    seasonNumberValue,
    isAuthResolved && Boolean(user) && hasValidParams,
  )
  const userRecordQuery = useUserMediaRecordQuery(
    user?.uid ?? null,
    hasValidParams ? provider : 'tmdb',
    'tv',
    sourceId,
  )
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

  if (!hasValidParams) {
    return <Navigate to="/" />
  }

  if (mediaQuery.isLoading || seasonQuery.isLoading || !mediaQuery.data || !seasonQuery.data) {
    return (
      <PageRoot>
        <Content>
          <HeroCard>
            <Skeleton variant="rounded" height={460} sx={{ borderRadius: '24px' }} />
          </HeroCard>

          <HeroCard>
            <HeroBody>
              <Skeleton variant="rounded" width={240} height={36} sx={{ borderRadius: '16px' }} />
              <Skeleton variant="rounded" width="100%" height={120} sx={{ mt: 2, borderRadius: '20px' }} />
              <Skeleton variant="rounded" width={280} height={48} sx={{ mt: 2, borderRadius: '16px' }} />
            </HeroBody>
          </HeroCard>
        </Content>
      </PageRoot>
    )
  }

  const media = mediaQuery.data
  const season = seasonQuery.data
  const episode = season.episodes.find((value) => value.episodeNumber === episodeNumberValue)

  if (!episode) {
    return <Navigate to="/" />
  }

  const todayIso = new Date().toISOString().slice(0, 10)
  const isEpisodeReleased = episode.airDate ? episode.airDate <= todayIso : false
  const storedSeason = userRecordQuery.data?.seasons?.[String(season.seasonNumber)]
  const storedEpisode =
    storedSeason?.episodes?.[String(episode.episodeNumber)] ??
    ((storedSeason?.watched || userRecordQuery.data?.consumed) && isEpisodeReleased
      ? {
          episodeNumber: episode.episodeNumber,
          name: episode.name,
          watched: true,
          watchCount: Math.max(storedSeason?.watchCount ?? userRecordQuery.data?.consumeCount ?? 1, 1),
          userRating: null,
          runtimeMinutes: episode.runtimeMinutes,
          airDate: episode.airDate,
        }
      : null)
  const displayedEpisodeProgress = isEpisodeReleased
    ? storedEpisode
    : storedEpisode
      ? {
          ...storedEpisode,
          watched: false,
          watchCount: 0,
        }
      : null
  const canTrackEpisode = Boolean(userRecordQuery.data?.isFavourite) && isEpisodeReleased
  const episodeDescription = episode.overview || t('season.noEpisodeDescription')
  const shouldClampDescription = episodeDescription.length > 260

  return (
    <PageRoot>
      <Content>
        <RussianContentPrompt
          warnings={episode.warnings}
          storageKey={getSensitiveContentStorageKey(provider, 'tv', sourceId)}
          onDecline={() => {
            if (window.history.length > 1) {
              window.history.back()
              return
            }

            void navigate({ to: '/' })
          }}
        />

        <Box sx={{ position: 'relative', overflow: 'visible', isolation: 'isolate' }}>
          <DetailsBackButton
            title={t('details.back')}
            onBack={() => {
              window.history.back()
            }}
          >
            <DetailsShortcutButton
              title={t('details.navigation.openSeason')}
              onClick={() => {
                void navigate({
                  to: '/title/$provider/$mediaType/$sourceId/season/$seasonNumber',
                  params: {
                    provider,
                    mediaType: 'tv',
                    sourceId,
                    seasonNumber: String(season.seasonNumber),
                  },
                })
              }}
            >
              <ViewStreamRoundedIcon />
            </DetailsShortcutButton>
            <DetailsShortcutButton
              title={t('details.navigation.openSeries')}
              onClick={() => {
                void navigate({
                  to: '/title/$provider/$mediaType/$sourceId',
                  params: {
                    provider,
                    mediaType: 'tv',
                    sourceId,
                  },
                })
              }}
            >
              <TvRoundedIcon />
            </DetailsShortcutButton>
          </DetailsBackButton>

          <HeroCard>
            <HeroMedia>
              {episode.fallbackImageUrl ? (
                <EpisodeImage src={episode.fallbackImageUrl} alt={episode.name} />
              ) : (
                <EpisodeImageFallback aria-hidden="true" />
              )}
              <HeroOverlay>
                <div>
                  <Eyebrow>{t('season.episodeNumber', { value: episode.episodeNumber })}</Eyebrow>
                  <Title>{episode.name}</Title>
                  <Typography color="rgba(232,236,243,0.74)">
                    {media.title} · {season.title}
                  </Typography>
                </div>
              </HeroOverlay>
            </HeroMedia>
          </HeroCard>
        </Box>

        <HeroCard>
          <HeroBody>
            {episode.rating ? (
              <RatingsRow
                primaryRating={episode.rating}
                primaryScale={episode.ratingScale}
                primarySource={episode.ratingSource}
                secondaryRatings={episode.secondaryRatings}
              />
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
              {episodeDescription}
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
              {canTrackEpisode ? (
                <Tooltip
                  title={
                    displayedEpisodeProgress?.watched
                      ? t('season.actions.unwatchEpisode')
                      : t('season.actions.watchEpisode')
                  }
                >
                  <ActionButton
                    active={displayedEpisodeProgress?.watched}
                    disabled={toggleEpisodeMutation.isPending}
                    onClick={(event) => {
                      event.preventDefault()
                      event.stopPropagation()
                      void toggleEpisodeMutation.mutateAsync({
                        media,
                        season,
                        episodeNumber: episode.episodeNumber,
                      })
                    }}
                  >
                    {toggleEpisodeMutation.isPending ? <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} /> : <TaskAltRoundedIcon />}
                  </ActionButton>
                </Tooltip>
              ) : null}

              {displayedEpisodeProgress?.watchCount ? (
                <Typography color="text.secondary">
                  {t('season.episodeWatchCount', {
                    count: displayedEpisodeProgress.watchCount,
                  })}
                </Typography>
              ) : null}

              {canTrackEpisode &&
              (displayedEpisodeProgress?.watched || (displayedEpisodeProgress?.watchCount ?? 0) > 0) ? (
                <Tooltip title={t('season.actions.rewatchEpisode')}>
                  <ActionButton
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
                    {replayEpisodeMutation.isPending ? <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} /> : <ReplayRoundedIcon />}
                  </ActionButton>
                </Tooltip>
              ) : null}

              {canTrackEpisode && (displayedEpisodeProgress?.watchCount ?? 0) > 1 ? (
                <Tooltip title={t('season.actions.decreaseEpisodeReplay')}>
                  <ActionButton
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
                    {decrementEpisodeReplayMutation.isPending ? <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} /> : <RemoveCircleOutlineRoundedIcon />}
                  </ActionButton>
                </Tooltip>
              ) : null}
            </ActionsRow>

            {episode.cast.length > 0 ? (
              <Box sx={{ mt: 3 }}>
                <CastSection cast={episode.cast} />
              </Box>
            ) : null}
          </HeroBody>
        </HeroCard>

        {episode.warnings.length > 0 ? (
          <SignalBanner
            title={t('details.caution')}
            messages={episode.warnings}
            tone="caution"
          />
        ) : null}

        {episode.highlights.length > 0 ? (
          <SignalBanner
            title={t('details.ukraineMentioned')}
            messages={episode.highlights}
            tone="celebration"
          />
        ) : null}

        <InfoDrawer
          open={isDescriptionOpen}
          onClose={() => {
            setIsDescriptionOpen(false)
          }}
          title={episode.name}
          description={episodeDescription}
          imageUrl={episode.fallbackImageUrl}
          eyebrow={`${media.title} · ${season.title}`}
        />
      </Content>
    </PageRoot>
  )
}
