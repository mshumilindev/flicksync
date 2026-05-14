import { CircularProgress, Typography } from '@mui/material'
import { Navigate, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { mapLibraryItemToMediaCard } from '@/features/library/mappers'
import { useAuthStore } from '@/lib/store/authStore'
import { useFriendLibraryQuery, useUserProfileQuery } from '@/features/social/queries'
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

export const FriendLibraryPage = () => {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const { friendUid } = useParams({ from: '/friends/$friendUid' })
  const profileQuery = useUserProfileQuery(friendUid)
  const libraryQuery = useFriendLibraryQuery(friendUid)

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

  const items = (libraryQuery.data ?? []) as Array<{
    mediaType: 'tv' | 'movie' | 'game'
    isFavourite: boolean
    isWishlisted: boolean
    [key: string]: unknown
  }>
  const favouriteSeries = items.filter((item) => item.mediaType === 'tv' && item.isFavourite).map((item) => mapLibraryItemToMediaCard(item as never))
  const favouriteMovies = items.filter((item) => item.mediaType === 'movie' && item.isFavourite).map((item) => mapLibraryItemToMediaCard(item as never))
  const favouriteGames = items.filter((item) => item.mediaType === 'game' && item.isFavourite).map((item) => mapLibraryItemToMediaCard(item as never))
  const wishlistedSeries = items.filter((item) => item.mediaType === 'tv' && item.isWishlisted).map((item) => mapLibraryItemToMediaCard(item as never))
  const wishlistedMovies = items.filter((item) => item.mediaType === 'movie' && item.isWishlisted).map((item) => mapLibraryItemToMediaCard(item as never))
  const wishlistedGames = items.filter((item) => item.mediaType === 'game' && item.isWishlisted).map((item) => mapLibraryItemToMediaCard(item as never))

  return (
    <PageRoot>
      <Content>
        <HeroCard>
          <HeroEyebrow>{t('friends.friendLibraryEyebrow')}</HeroEyebrow>
          <HeroTitle>{profileQuery.data?.displayName ?? t('friends.friendLibraryFallback')}</HeroTitle>
          <HeroDescription>{t('friends.friendLibraryDescription')}</HeroDescription>
        </HeroCard>

        {libraryQuery.isLoading ? (
          <PageState>
            <CircularProgress color="primary" />
          </PageState>
        ) : null}

        {!libraryQuery.isLoading &&
        favouriteSeries.length === 0 &&
        favouriteMovies.length === 0 &&
        favouriteGames.length === 0 &&
        wishlistedSeries.length === 0 &&
        wishlistedMovies.length === 0 &&
        wishlistedGames.length === 0 ? (
          <NoticeCard>
            <NoticeTitle variant="subtitle1">{t('friends.emptyFriendLibrary')}</NoticeTitle>
            <Typography color="text.secondary">{t('friends.emptyFriendLibraryDescription')}</Typography>
          </NoticeCard>
        ) : null}

        <SectionsGrid>
          {favouriteSeries.length > 0 ? <MediaSection title={t('favourites.sections.series')} items={favouriteSeries} /> : null}
          {favouriteMovies.length > 0 ? <MediaSection title={t('favourites.sections.movies')} items={favouriteMovies} /> : null}
          {favouriteGames.length > 0 ? <MediaSection title={t('favourites.sections.games')} items={favouriteGames} /> : null}
          {wishlistedSeries.length > 0 ? <MediaSection title={t('wishlist.sections.series')} items={wishlistedSeries} /> : null}
          {wishlistedMovies.length > 0 ? <MediaSection title={t('wishlist.sections.movies')} items={wishlistedMovies} /> : null}
          {wishlistedGames.length > 0 ? <MediaSection title={t('wishlist.sections.games')} items={wishlistedGames} /> : null}
        </SectionsGrid>
      </Content>
    </PageRoot>
  )
}
