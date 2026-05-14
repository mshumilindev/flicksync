import { CircularProgress, Tab, Tabs, Typography } from '@mui/material'
import { Navigate } from '@tanstack/react-router'
import { startTransition, useDeferredValue, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import type { ExploreTabKey } from '@/features/discover/types'
import { useFavouriteActorsQuery } from '@/features/actors/queries'
import { useExploreItemsQuery } from '@/features/discover/queries'
import { mapLibraryItemToMediaCard } from '@/features/library/mappers'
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
  HeroCard,
  HeroDescription,
  HeroEyebrow,
  HeroTitle,
  PageRoot,
  PageState,
  SectionsGrid,
} from '@/pages/home/HomePage.styles'
import { MediaSection } from '@/shared/ui/media/MediaSection'

const tabs: ExploreTabKey[] = [
  'youMightLike',
  'mostPopular',
  'trendingToday',
  'trendingThisWeek',
  'trendingThisMonth',
]

export const ExplorePage = () => {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const [tab, setTab] = useState<ExploreTabKey>('youMightLike')
  const deferredTab = useDeferredValue(tab)
  const libraryQuery = useUserLibraryQuery(user?.uid ?? null)
  const toggleAbandonedMutation = useToggleAbandonedMutation(user?.uid ?? null)
  const toggleConsumedMutation = useToggleConsumedMutation(user?.uid ?? null)
  const toggleFavouriteMutation = useToggleFavouriteMutation(user?.uid ?? null)
  const toggleWishlistMutation = useToggleWishlistMutation(user?.uid ?? null)
  const favouriteActorsQuery = useFavouriteActorsQuery(user?.uid ?? null)

  const recommendationSeeds = useMemo(
    () =>
      (libraryQuery.data ?? [])
        .filter((item) => !item.abandoned && (item.isFavourite || item.consumed))
        .map(mapLibraryItemToMediaCard),
    [libraryQuery.data],
  )
  const trackedIds = useMemo(
    () =>
      new Set(
        (libraryQuery.data ?? [])
          .filter((item) => (item.isFavourite && !item.abandoned) || item.isWishlisted)
          .map((item) => `${item.provider}:${item.mediaType}:${item.sourceId}`),
      ),
    [libraryQuery.data],
  )

  const exploreQuery = useExploreItemsQuery(
    deferredTab,
    recommendationSeeds,
    (favouriteActorsQuery.data ?? []).map((actor) => actor.sourceId),
  )

  const resultItems = (exploreQuery.data ?? []).filter(
    (item) => item.released && !trackedIds.has(`${item.provider}:${item.mediaType}:${item.sourceId}`),
  )
  const libraryActions = {
    recordsById: new Map((libraryQuery.data ?? []).map((item) => [item.id, item])),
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
  const sectionLimit = tab === 'youMightLike' ? 6 : 6
  const tvItems = resultItems.filter((item) => item.mediaType === 'tv').slice(0, sectionLimit)
  const movieItems = resultItems.filter((item) => item.mediaType === 'movie').slice(0, sectionLimit)
  const gameItems = resultItems.filter((item) => item.mediaType === 'game').slice(0, sectionLimit)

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
        <HeroCard>
          <HeroEyebrow>{t('explore.eyebrow')}</HeroEyebrow>
          <HeroTitle>{t('explore.title')}</HeroTitle>
          <HeroDescription>{t('explore.description')}</HeroDescription>
        </HeroCard>

        <HeroCard>
          <Tabs
            value={tab}
            onChange={(_, nextValue) => {
              startTransition(() => {
                setTab(nextValue)
              })
            }}
            variant="scrollable"
            allowScrollButtonsMobile
          >
            {tabs.map((tabKey) => (
              <Tab key={tabKey} label={t(`explore.tabs.${tabKey}`)} value={tabKey} />
            ))}
          </Tabs>
        </HeroCard>

        {exploreQuery.isLoading ? (
          <PageState>
            <CircularProgress color="primary" />
          </PageState>
        ) : null}

        {resultItems.length > 0 ? (
        <SectionsGrid>
          {tvItems.length > 0 ? (
            <MediaSection title={t('search.sections.series')} items={tvItems} libraryActions={libraryActions} />
          ) : null}
          {movieItems.length > 0 ? (
            <MediaSection title={t('search.sections.movies')} items={movieItems} libraryActions={libraryActions} />
          ) : null}
          {gameItems.length > 0 ? (
            <MediaSection title={t('search.sections.games')} items={gameItems} libraryActions={libraryActions} />
          ) : null}
        </SectionsGrid>
        ) : null}

        {!exploreQuery.isLoading && resultItems.length === 0 ? (
          <HeroCard>
            <Typography sx={{ color: 'rgba(232,236,243,0.76)' }}>
              {t('search.emptyShort')}
            </Typography>
          </HeroCard>
        ) : null}
      </Content>
    </PageRoot>
  )
}
