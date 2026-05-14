import { CircularProgress, Tab, Tabs, TextField, Typography } from '@mui/material'
import { useQueries } from '@tanstack/react-query'
import { Navigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { fetchMediaShellDetails } from '@/features/discover/api'
import { useDiscoveryLanguage } from '@/features/discover/queries'
import { mapLibraryItemToMediaCard, mapLibraryItemToMediaCardWithSeasons } from '@/features/library/mappers'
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
  NoticeCard,
  NoticeTitle,
  PageRoot,
  PageState,
  SectionsGrid,
} from '@/pages/home/HomePage.styles'
import { MediaSection } from '@/shared/ui/media/MediaSection'

const matchesNormalizedQuery = (title: string, normalizedQuery: string) =>
  normalizedQuery.length === 0 || title.toLowerCase().includes(normalizedQuery)

export const FavouritesPage = () => {
  const { t } = useTranslation()
  const discoveryLanguage = useDiscoveryLanguage()
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const libraryQuery = useUserLibraryQuery(user?.uid ?? null)
  const toggleConsumedMutation = useToggleConsumedMutation(user?.uid ?? null)
  const toggleAbandonedMutation = useToggleAbandonedMutation(user?.uid ?? null)
  const toggleFavouriteMutation = useToggleFavouriteMutation(user?.uid ?? null)
  const toggleWishlistMutation = useToggleWishlistMutation(user?.uid ?? null)
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'tv' | 'movie' | 'game'>('tv')
  const items = useMemo(() => libraryQuery.data ?? [], [libraryQuery.data])
  const normalizedQuery = query.trim().toLowerCase()
  const sortByRemainingProgress = <T extends { progress?: { complete?: boolean } }>(collection: T[]) =>
    [...collection].sort((left, right) => Number(left.progress?.complete) - Number(right.progress?.complete))
  const favouriteSeriesItems = useMemo(
    () => items.filter((item) => item.mediaType === 'tv' && item.isFavourite && !item.abandoned),
    [items],
  )
  const favouriteSeriesStatusQueries = useQueries({
    queries: favouriteSeriesItems.map((item) => ({
      queryKey: ['media-shell', item.provider, item.mediaType, item.sourceId, discoveryLanguage],
      queryFn: () => fetchMediaShellDetails(item.provider, item.mediaType, item.sourceId),
      staleTime: 1000 * 60 * 15,
      gcTime: 1000 * 60 * 45,
      refetchOnMount: false,
      refetchOnReconnect: false,
    })),
  })
  const finishedSeriesIds = useMemo(
    () =>
      new Set(
        favouriteSeriesStatusQueries.flatMap((query, index) => {
          const item = favouriteSeriesItems[index]
          const status = query.data?.status?.toLowerCase() ?? ''

          if (!item || !item.consumed) {
            return []
          }

          return status.includes('ended') || status.includes('canceled') || status.includes('cancelled')
            ? [item.id]
            : []
        }),
      ),
    [favouriteSeriesItems, favouriteSeriesStatusQueries],
  )
  const activeFavouriteSeries = useMemo(
    () =>
      sortByRemainingProgress(
        favouriteSeriesItems
          .filter((item) => !finishedSeriesIds.has(item.id) && matchesNormalizedQuery(item.title, normalizedQuery))
          .map((item) => {
            const query = favouriteSeriesStatusQueries.find((_, index) => favouriteSeriesItems[index]?.id === item.id)
            return mapLibraryItemToMediaCardWithSeasons(
              item,
              query?.data?.mediaType === 'tv' ? query.data.seasons : null,
            )
          }),
      ),
    [favouriteSeriesItems, favouriteSeriesStatusQueries, finishedSeriesIds, normalizedQuery],
  )
  const completedSeries = useMemo(
    () =>
      sortByRemainingProgress(
        favouriteSeriesItems
          .filter((item) => finishedSeriesIds.has(item.id) && matchesNormalizedQuery(item.title, normalizedQuery))
          .map((item) => {
            const query = favouriteSeriesStatusQueries.find((_, index) => favouriteSeriesItems[index]?.id === item.id)
            return mapLibraryItemToMediaCardWithSeasons(
              item,
              query?.data?.mediaType === 'tv' ? query.data.seasons : null,
            )
          }),
      ),
    [favouriteSeriesItems, favouriteSeriesStatusQueries, finishedSeriesIds, normalizedQuery],
  )
  const abandonedSeries = useMemo(
    () =>
      sortByRemainingProgress(
        items
          .filter(
            (item) =>
              item.mediaType === 'tv' &&
              item.isFavourite &&
              item.abandoned &&
              matchesNormalizedQuery(item.title, normalizedQuery),
          )
          .map(mapLibraryItemToMediaCard),
      ),
    [items, normalizedQuery],
  )
  const favouriteMovies = useMemo(
    () =>
      sortByRemainingProgress(
        items
          .filter((item) => item.mediaType === 'movie' && item.isFavourite && matchesNormalizedQuery(item.title, normalizedQuery))
          .map(mapLibraryItemToMediaCard),
      ),
    [items, normalizedQuery],
  )
  const favouriteGames = useMemo(
    () =>
      sortByRemainingProgress(
        items
          .filter((item) => item.mediaType === 'game' && item.isFavourite && matchesNormalizedQuery(item.title, normalizedQuery))
          .map(mapLibraryItemToMediaCard),
      ),
    [items, normalizedQuery],
  )
  const libraryActions = {
    recordsById: new Map(items.map((item) => [item.id, item])),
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
          <HeroEyebrow>{t('favourites.eyebrow')}</HeroEyebrow>
          <HeroTitle>{t('favourites.title')}</HeroTitle>
          <HeroDescription>{t('favourites.description')}</HeroDescription>
          <Tabs
            value={activeTab}
            onChange={(_, value) => {
              setActiveTab(value)
            }}
            sx={{ mt: 2 }}
          >
            <Tab value="tv" label={t('favourites.sections.series')} />
            <Tab value="movie" label={t('favourites.sections.movies')} />
            <Tab value="game" label={t('favourites.sections.games')} />
          </Tabs>
          <TextField
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
            }}
            placeholder={t('search.placeholder')}
            fullWidth
            sx={{ mt: 2.5 }}
          />
        </HeroCard>

        {libraryQuery.isLoading ? (
          <PageState>
            <CircularProgress color="primary" />
          </PageState>
        ) : null}

        {!libraryQuery.isLoading &&
        ((activeTab === 'tv' &&
          activeFavouriteSeries.length === 0 &&
          completedSeries.length === 0 &&
          abandonedSeries.length === 0) ||
          (activeTab === 'movie' && favouriteMovies.length === 0) ||
          (activeTab === 'game' && favouriteGames.length === 0)) ? (
          <NoticeCard>
            <NoticeTitle variant="subtitle1">
              {normalizedQuery ? t('search.emptyTitle') : t('favourites.emptyTitle')}
            </NoticeTitle>
            <Typography color="text.secondary">
              {normalizedQuery ? t('search.emptyShort') : t('favourites.emptyDescription')}
            </Typography>
          </NoticeCard>
        ) : null}

        <SectionsGrid>
          {activeTab === 'tv' && activeFavouriteSeries.length > 0 ? (
            <MediaSection
              title={t('favourites.sections.series')}
              items={activeFavouriteSeries}
              showPendingBadges
              libraryActions={libraryActions}
            />
          ) : null}
          {activeTab === 'movie' && favouriteMovies.length > 0 ? (
            <MediaSection
              title={t('favourites.sections.movies')}
              items={favouriteMovies}
              showPendingBadges
              libraryActions={libraryActions}
            />
          ) : null}
          {activeTab === 'game' && favouriteGames.length > 0 ? (
            <MediaSection
              title={t('favourites.sections.games')}
              items={favouriteGames}
              showPendingBadges
              libraryActions={libraryActions}
            />
          ) : null}
          {activeTab === 'tv' && completedSeries.length > 0 ? (
            <MediaSection
              title={t('favourites.completedSeries')}
              items={completedSeries}
              libraryActions={libraryActions}
            />
          ) : null}
          {activeTab === 'tv' && abandonedSeries.length > 0 ? (
            <MediaSection title={t('favourites.abandonedSeries')} items={abandonedSeries} libraryActions={libraryActions} />
          ) : null}
        </SectionsGrid>
      </Content>
    </PageRoot>
  )
}
