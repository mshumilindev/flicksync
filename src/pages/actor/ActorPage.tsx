import RssFeedRoundedIcon from '@mui/icons-material/RssFeedRounded'
import { Box, CircularProgress, Typography } from '@mui/material'
import { Navigate, useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useFavouriteActorRecordQuery, useToggleFavouriteActorMutation } from '@/features/actors/queries'
import { useActorDetailsQuery } from '@/features/discover/queries'
import {
  useToggleAbandonedMutation,
  useToggleConsumedMutation,
  useToggleFavouriteMutation,
  useToggleWishlistMutation,
  useUserLibraryQuery,
} from '@/features/library/queries'
import { useAuthStore } from '@/lib/store/authStore'
import {
  Content,
  DashboardCard,
  HeroCard,
  HeroDescription,
  HeroEyebrow,
  HeroTitle,
  PageRoot,
  PageState,
  SectionsGrid,
} from '@/pages/home/HomePage.styles'
import { DetailsBackButton } from '@/shared/ui/details/DetailsBackButton'
import { ActionButton } from '@/pages/details/DetailsPage.styles'
import { MediaSection } from '@/shared/ui/media/MediaSection'
import { Tooltip } from '@/shared/ui/Tooltip'
import { InfoDrawer } from '@/shared/ui/overlays/InfoDrawer'
import { RussianContentPrompt } from '@/shared/ui/notices/RussianContentPrompt'
import { SignalBanner } from '@/shared/ui/notices/SignalBanner'

export const ActorPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [isBiographyOpen, setIsBiographyOpen] = useState(false)
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const { sourceId } = useParams({ from: '/person/$sourceId' })
  const actorQuery = useActorDetailsQuery(sourceId, isAuthResolved && Boolean(user))
  const favouriteActorQuery = useFavouriteActorRecordQuery(user?.uid ?? null, sourceId)
  const toggleFavouriteActorMutation = useToggleFavouriteActorMutation(user?.uid ?? null)
  const libraryQuery = useUserLibraryQuery(user?.uid ?? null)
  const toggleFavouriteMutation = useToggleFavouriteMutation(user?.uid ?? null)
  const toggleWishlistMutation = useToggleWishlistMutation(user?.uid ?? null)
  const toggleConsumedMutation = useToggleConsumedMutation(user?.uid ?? null)
  const toggleAbandonedMutation = useToggleAbandonedMutation(user?.uid ?? null)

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

  if (actorQuery.isLoading || !actorQuery.data) {
    return (
      <PageState>
        <CircularProgress color="primary" />
      </PageState>
    )
  }

  const actor = actorQuery.data
  const libraryRecordsById = new Map((libraryQuery.data ?? []).map((item) => [item.id, item]))
  const credits = actor.credits.map((item) => ({
    id: item.id,
    sourceId: item.sourceId,
    provider: item.provider,
    mediaType: item.mediaType,
    title: item.title,
    popularity: null,
    year: item.year,
    releaseDate: item.releaseDate,
    released: item.released,
    runtimeMinutes: null,
    rating: null,
    ratingScale: 10,
    ratingSource: '',
    imageUrl: item.imageUrl,
    description: item.role ?? '',
    platforms: [],
  }))

  return (
    <PageRoot>
      <Content>
        <RussianContentPrompt
          warnings={actor.warnings}
          storageKey={`rf-warning:actor:${actor.id}`}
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
              if (window.history.length > 1) {
                window.history.back()
                return
              }

              void navigate({ to: '/' })
            }}
          />

          <HeroCard>
            <Box
              sx={{
                display: 'grid',
                gap: 3,
                gridTemplateColumns: '220px minmax(0, 1fr)',
                alignItems: 'center',
                '@media (max-width: 720px)': {
                  gridTemplateColumns: '1fr',
                },
              }}
            >
              {actor.imageUrl ? (
                <Box
                  component="img"
                  src={actor.imageUrl}
                  alt={actor.name}
                  sx={{
                    width: '100%',
                    maxWidth: 220,
                    aspectRatio: '2 / 3',
                    objectFit: 'cover',
                    borderRadius: '22px',
                    border: '1px solid rgba(255,255,255,0.08)',
                    justifySelf: 'center',
                    filter: actor.isDeceased ? 'grayscale(1) brightness(0.9)' : 'none',
                  }}
                />
              ) : null}

              <div>
                <HeroEyebrow>{actor.knownForDepartment ?? t('actor.eyebrow')}</HeroEyebrow>
                <HeroTitle sx={{ maxWidth: 'none' }}>{actor.name}</HeroTitle>
                <HeroDescription sx={{ fontSize: '0.98rem', lineHeight: 1.5, maxWidth: '54ch' }}>
                  {(actor.biography || t('actor.noBiography')).slice(0, 260)}
                  {(actor.biography?.length ?? 0) > 260 ? '…' : ''}
                </HeroDescription>
                {(actor.biography?.length ?? 0) > 260 ? (
                  <Typography
                    component="button"
                    onClick={() => {
                      setIsBiographyOpen(true)
                    }}
                    sx={{
                      mt: 1.25,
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
                <Box sx={{ mt: 2 }}>
                  <Tooltip
                    title={
                      favouriteActorQuery.data
                        ? t('actor.removeFavourite')
                        : t('actor.addFavourite')
                    }
                  >
                    <ActionButton
                      active={Boolean(favouriteActorQuery.data)}
                      disabled={toggleFavouriteActorMutation.isPending}
                      onClick={(event) => {
                        event.preventDefault()
                        event.stopPropagation()
                        void toggleFavouriteActorMutation.mutateAsync(actor)
                      }}
                    >
                      {toggleFavouriteActorMutation.isPending ? (
                        <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} />
                      ) : (
                        <RssFeedRoundedIcon />
                      )}
                    </ActionButton>
                  </Tooltip>
                </Box>
              </div>
            </Box>
          </HeroCard>
        </Box>

        <SectionsGrid>
          {actor.warnings.length > 0 ? (
            <SignalBanner
              title={t('details.caution')}
              messages={actor.warnings}
              tone="caution"
            />
          ) : null}

          {actor.highlights.length > 0 ? (
            <SignalBanner
              title={t('details.ukraineMentioned')}
              messages={actor.highlights}
              tone="celebration"
            />
          ) : null}

          {credits.length > 0 ? (
            <MediaSection
              title={t('actor.filmography')}
              items={credits}
              libraryActions={{
                recordsById: libraryRecordsById,
                onToggleFavourite: (media) => {
                  void toggleFavouriteMutation.mutateAsync(media)
                },
                onToggleWishlist: (media) => {
                  void toggleWishlistMutation.mutateAsync(media)
                },
                onToggleConsumed: (media) => {
                  void toggleConsumedMutation.mutateAsync(media)
                },
                onToggleAbandoned: (media) => {
                  void toggleAbandonedMutation.mutateAsync(media)
                },
              }}
            />
          ) : (
            <DashboardCard>
              <Typography color="text.secondary">{t('actor.noFilmography')}</Typography>
            </DashboardCard>
          )}
        </SectionsGrid>

        <InfoDrawer
          open={isBiographyOpen}
          onClose={() => {
            setIsBiographyOpen(false)
          }}
          title={actor.name}
          description={actor.biography || t('actor.noBiography')}
          imageUrl={actor.imageUrl}
          eyebrow={actor.knownForDepartment ?? t('actor.eyebrow')}
        />
      </Content>
    </PageRoot>
  )
}

export default ActorPage
