import { CircularProgress, Tab, Tabs, TextField, Typography } from '@mui/material'
import { Navigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { mapLibraryItemToMediaCard } from '@/features/library/mappers'
import {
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

export const WishlistPage = () => {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const libraryQuery = useUserLibraryQuery(user?.uid ?? null)
  const toggleConsumedMutation = useToggleConsumedMutation(user?.uid ?? null)
  const toggleFavouriteMutation = useToggleFavouriteMutation(user?.uid ?? null)
  const toggleWishlistMutation = useToggleWishlistMutation(user?.uid ?? null)
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'tv' | 'movie' | 'game'>('tv')
  const items = useMemo(() => libraryQuery.data ?? [], [libraryQuery.data])
  const normalizedQuery = query.trim().toLowerCase()
  const wishlistedSeries = useMemo(
    () =>
      items
        .filter(
          (item) => item.mediaType === 'tv' && item.isWishlisted && matchesNormalizedQuery(item.title, normalizedQuery),
        )
        .map(mapLibraryItemToMediaCard),
    [items, normalizedQuery],
  )
  const wishlistedMovies = useMemo(
    () =>
      items
        .filter(
          (item) =>
            item.mediaType === 'movie' && item.isWishlisted && matchesNormalizedQuery(item.title, normalizedQuery),
        )
        .map(mapLibraryItemToMediaCard),
    [items, normalizedQuery],
  )
  const wishlistedGames = useMemo(
    () =>
      items
        .filter(
          (item) => item.mediaType === 'game' && item.isWishlisted && matchesNormalizedQuery(item.title, normalizedQuery),
        )
        .map(mapLibraryItemToMediaCard),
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
          <HeroEyebrow>{t('wishlist.eyebrow')}</HeroEyebrow>
          <HeroTitle>{t('wishlist.title')}</HeroTitle>
          <HeroDescription>{t('wishlist.description')}</HeroDescription>
          <Tabs
            value={activeTab}
            onChange={(_, value) => {
              setActiveTab(value)
            }}
            sx={{ mt: 2 }}
          >
            <Tab value="tv" label={t('wishlist.sections.series')} />
            <Tab value="movie" label={t('wishlist.sections.movies')} />
            <Tab value="game" label={t('wishlist.sections.games')} />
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
        ((activeTab === 'tv' && wishlistedSeries.length === 0) ||
          (activeTab === 'movie' && wishlistedMovies.length === 0) ||
          (activeTab === 'game' && wishlistedGames.length === 0)) ? (
          <NoticeCard>
            <NoticeTitle variant="subtitle1">
              {normalizedQuery ? t('search.emptyTitle') : t('wishlist.emptyTitle')}
            </NoticeTitle>
            <Typography color="text.secondary">
              {normalizedQuery ? t('search.emptyShort') : t('wishlist.emptyDescription')}
            </Typography>
          </NoticeCard>
        ) : null}

        <SectionsGrid>
          {activeTab === 'tv' && wishlistedSeries.length > 0 ? (
            <MediaSection title={t('wishlist.sections.series')} items={wishlistedSeries} libraryActions={libraryActions} />
          ) : null}
          {activeTab === 'movie' && wishlistedMovies.length > 0 ? (
            <MediaSection title={t('wishlist.sections.movies')} items={wishlistedMovies} libraryActions={libraryActions} />
          ) : null}
          {activeTab === 'game' && wishlistedGames.length > 0 ? (
            <MediaSection title={t('wishlist.sections.games')} items={wishlistedGames} libraryActions={libraryActions} />
          ) : null}
        </SectionsGrid>
      </Content>
    </PageRoot>
  )
}
