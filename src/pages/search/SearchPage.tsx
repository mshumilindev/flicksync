import { Suspense } from 'react'
import { useMemo, useState } from 'react'
import { CircularProgress, Tab, Tabs, Typography } from '@mui/material'
import { Navigate, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { useCatalogSearchSuspenseQuery } from '@/features/discover/queries'
import type { SearchActorItem } from '@/features/discover/types'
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
import { CastSection } from '@/shared/ui/cast/CastSection'
import { MediaSection, MediaSectionSkeleton } from '@/shared/ui/media/MediaSection'

const normalizeSearchText = (value: string | null | undefined) =>
  (value ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const GENRE_QUERY_PREFIX = 'genre:'
const parseGenreQuery = (value: string) =>
  value.toLowerCase().startsWith(GENRE_QUERY_PREFIX) ? value.slice(GENRE_QUERY_PREFIX.length).trim() : null

const SearchResultsContent = ({
  query,
  excludedIds,
  libraryActions,
  activeTab,
}: {
  query: string
  excludedIds: Set<string>
  libraryActions: NonNullable<Parameters<typeof MediaSection>[0]['libraryActions']>
  activeTab: 'tv' | 'movie' | 'game'
}) => {
  const { t } = useTranslation()
  const searchQuery = useCatalogSearchSuspenseQuery(query, 5)
  const results = searchQuery.data.media
  const actors = searchQuery.data.actors
  const genreQuery = parseGenreQuery(query)
  const groupedSearchResults = useMemo(() => {
    const normalizedQuery = normalizeSearchText(query)
    const queryTokens = normalizedQuery.split(' ').filter(Boolean)
    const toYearNumber = (year: string | null) => Number(year ?? 0) || 0
    const getNormalizedRating = (rating: number | null, scale: number) =>
      rating == null || scale <= 0 ? 0 : rating / scale
    const getItemPriorityScore = (item: (typeof results)[number]) =>
      (item.popularity ?? 0) * 1000 +
      getNormalizedRating(item.rating, item.ratingScale) * 100 +
      toYearNumber(item.year)
    const getTextMatchScore = (item: (typeof results)[number]) => {
      const normalizedTitle = normalizeSearchText(item.title)

      if (!normalizedQuery || !normalizedTitle) {
        return 0
      }

      if (normalizedTitle === normalizedQuery) {
        return 10000
      }

      if (normalizedTitle.startsWith(`${normalizedQuery} `) || normalizedTitle.startsWith(normalizedQuery)) {
        return 7000
      }

      if (normalizedTitle.includes(` ${normalizedQuery} `) || normalizedTitle.endsWith(` ${normalizedQuery}`)) {
        return 5000
      }

      const matchedTokens = queryTokens.filter((token) => normalizedTitle.includes(token)).length
      if (matchedTokens === queryTokens.length && queryTokens.length > 1) {
        return 3200 + matchedTokens * 100
      }

      if (matchedTokens > 0) {
        return 1600 + matchedTokens * 80
      }

      return 0
    }

    const isStrongResult = (item: (typeof results)[number]) => {
      const normalizedRating = getNormalizedRating(item.rating, item.ratingScale)
      return item.provider === 'rawg' ? normalizedRating >= 0.74 : normalizedRating >= 0.68
    }

    const sorted = [...results].sort(
      (left, right) =>
        getTextMatchScore(right) - getTextMatchScore(left) ||
        getItemPriorityScore(right) - getItemPriorityScore(left),
    )
    const strongResults = sorted.filter(isStrongResult)
    const fallbackResults = sorted.filter((item) => !isStrongResult(item))
    const byScore = [...strongResults, ...fallbackResults]

    const filterExcluded = (items: typeof byScore) =>
      genreQuery
        ? items.filter((item) => !excludedIds.has(`${item.provider}_${item.mediaType}_${item.sourceId}`))
        : items

    return {
      tv: (genreQuery ? filterExcluded(byScore.filter((item) => item.mediaType === 'tv')).slice(0, 12) : filterExcluded(byScore.filter((item) => item.mediaType === 'tv'))),
      movie: (genreQuery ? filterExcluded(byScore.filter((item) => item.mediaType === 'movie')).slice(0, 12) : filterExcluded(byScore.filter((item) => item.mediaType === 'movie'))),
      game: (genreQuery ? filterExcluded(byScore.filter((item) => item.mediaType === 'game')).slice(0, 12) : filterExcluded(byScore.filter((item) => item.mediaType === 'game'))),
    }
  }, [excludedIds, genreQuery, query, results])

  const actorCards = genreQuery ? [] : actors.map((actor: SearchActorItem) => ({
    id: actor.sourceId,
    name: actor.name,
    character: actor.knownForDepartment,
    imageUrl: actor.imageUrl,
    isDeceased: false,
    isRussian: false,
    isUkrainian: false,
  }))

  if (results.length === 0 && actors.length === 0) {
    return (
      <NoticeCard>
        <NoticeTitle variant="subtitle1">{t('search.emptyTitle')}</NoticeTitle>
        <Typography color="text.secondary">{t('search.emptyDescription')}</Typography>
      </NoticeCard>
    )
  }

  return (
    <SectionsGrid>
      {activeTab === 'tv' && groupedSearchResults.tv.length > 0 ? (
        <MediaSection
          title={t('search.sections.series')}
          items={groupedSearchResults.tv}
          libraryActions={libraryActions}
        />
      ) : null}
      {activeTab === 'movie' && groupedSearchResults.movie.length > 0 ? (
        <MediaSection
          title={t('search.sections.movies')}
          items={groupedSearchResults.movie}
          libraryActions={libraryActions}
        />
      ) : null}
      {activeTab === 'game' && groupedSearchResults.game.length > 0 ? (
        <MediaSection
          title={t('search.sections.games')}
          items={groupedSearchResults.game}
          libraryActions={libraryActions}
        />
      ) : null}
      {actorCards.length > 0 ? (
        <NoticeCard>
          <NoticeTitle variant="subtitle1">{t('search.sections.actors')}</NoticeTitle>
          <CastSection cast={actorCards} />
        </NoticeCard>
      ) : null}
    </SectionsGrid>
  )
}

export const SearchPage = () => {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const libraryQuery = useUserLibraryQuery(user?.uid ?? null)
  const toggleAbandonedMutation = useToggleAbandonedMutation(user?.uid ?? null)
  const toggleConsumedMutation = useToggleConsumedMutation(user?.uid ?? null)
  const toggleFavouriteMutation = useToggleFavouriteMutation(user?.uid ?? null)
  const toggleWishlistMutation = useToggleWishlistMutation(user?.uid ?? null)
  const [activeTab, setActiveTab] = useState<'tv' | 'movie' | 'game'>('tv')
  const { query } = useParams({ from: '/search/$query' })
  const normalizedQuery = query.trim()
  const genreQuery = parseGenreQuery(normalizedQuery)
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
  const excludedIds = new Set(
    (libraryQuery.data ?? [])
      .filter((item) => item.isFavourite || item.isWishlisted)
      .map((item) => item.id),
  )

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
          <HeroEyebrow>{t('search.eyebrow')}</HeroEyebrow>
          <HeroTitle>{t('search.title', { query: genreQuery ?? normalizedQuery })}</HeroTitle>
          <HeroDescription>{t('search.description')}</HeroDescription>
          <Tabs
            value={activeTab}
            onChange={(_, value) => {
              setActiveTab(value)
            }}
            sx={{ mt: 2 }}
          >
            <Tab value="tv" label={t('search.sections.series')} />
            <Tab value="movie" label={t('search.sections.movies')} />
            <Tab value="game" label={t('search.sections.games')} />
          </Tabs>
        </HeroCard>

        <Suspense
          key={normalizedQuery}
          fallback={
            <SectionsGrid>
              <MediaSectionSkeleton count={6} />
              <MediaSectionSkeleton count={6} />
              <MediaSectionSkeleton count={6} />
            </SectionsGrid>
          }
        >
          <SearchResultsContent
            query={normalizedQuery}
            excludedIds={excludedIds}
            libraryActions={libraryActions}
            activeTab={activeTab}
          />
        </Suspense>
      </Content>
    </PageRoot>
  )
}
