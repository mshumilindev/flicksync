import { createRootRoute, createRoute, lazyRouteComponent } from '@tanstack/react-router'

import { RootLayout } from '@/app/router/RootLayout'
import { RouterErrorFallback } from '@/app/router/RouterErrorFallback'

const HomePage = lazyRouteComponent(() => import('@/pages/home/HomePage'), 'HomePage')
const AuthPage = lazyRouteComponent(() => import('@/pages/auth/AuthPage'), 'AuthPage')
const DetailsPage = lazyRouteComponent(() => import('@/pages/details/DetailsPage'), 'DetailsPage')
const SeasonPage = lazyRouteComponent(() => import('@/pages/season/SeasonPage'), 'SeasonPage')
const EpisodePage = lazyRouteComponent(() => import('@/pages/episode/EpisodePage'), 'EpisodePage')
const ActorPage = lazyRouteComponent(() => import('@/pages/actor/ActorPage'), 'ActorPage')
const SearchPage = lazyRouteComponent(() => import('@/pages/search/SearchPage'), 'SearchPage')
const FavouriteActorsPage = lazyRouteComponent(
  () => import('@/pages/actors/FavouriteActorsPage'),
  'FavouriteActorsPage',
)
const FavouritesPage = lazyRouteComponent(
  () => import('@/pages/favourites/FavouritesPage'),
  'FavouritesPage',
)
const WishlistPage = lazyRouteComponent(() => import('@/pages/wishlist/WishlistPage'), 'WishlistPage')
const CalendarPage = lazyRouteComponent(() => import('@/pages/calendar/CalendarPage'), 'CalendarPage')
const ExplorePage = lazyRouteComponent(() => import('@/pages/explore/ExplorePage'), 'ExplorePage')
const FriendsPicksPage = lazyRouteComponent(
  () => import('@/pages/friends/FriendsPicksPage'),
  'FriendsPicksPage',
)
const FriendLibraryPage = lazyRouteComponent(
  () => import('@/pages/friends/FriendLibraryPage'),
  'FriendLibraryPage',
)
const NotificationsPage = lazyRouteComponent(
  () => import('@/pages/notifications/NotificationsPage'),
  'NotificationsPage',
)
const ProfilePage = lazyRouteComponent(() => import('@/pages/profile/ProfilePage'), 'ProfilePage')

const rootRoute = createRootRoute({
  component: RootLayout,
  errorComponent: RouterErrorFallback,
})

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
})

const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth',
  component: AuthPage,
})

const detailsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/title/$provider/$mediaType/$sourceId',
  component: DetailsPage,
})

const favouritesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/favourites',
  component: FavouritesPage,
})

const favouriteActorsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/favourite-actors',
  component: FavouriteActorsPage,
})

const wishlistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/wishlist',
  component: WishlistPage,
})

const friendsPicksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/friends-picks',
  component: FriendsPicksPage,
})

const calendarRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/calendar',
  component: CalendarPage,
})

const exploreRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/explore',
  component: ExplorePage,
})

const seasonRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/title/$provider/$mediaType/$sourceId/season/$seasonNumber',
  component: SeasonPage,
})

const episodeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/title/$provider/$mediaType/$sourceId/season/$seasonNumber/episode/$episodeNumber',
  component: EpisodePage,
})

const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/search/$query',
  component: SearchPage,
})

const actorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/person/$sourceId',
  component: ActorPage,
})

const friendLibraryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/friends/$friendUid',
  component: FriendLibraryPage,
})

const notificationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/notifications',
  component: NotificationsPage,
})

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profile',
  component: ProfilePage,
})

export const routeTree = rootRoute.addChildren([
  homeRoute,
  authRoute,
  detailsRoute,
  seasonRoute,
  episodeRoute,
  actorRoute,
  searchRoute,
  friendLibraryRoute,
  notificationsRoute,
  profileRoute,
  favouritesRoute,
  favouriteActorsRoute,
  wishlistRoute,
  friendsPicksRoute,
  calendarRoute,
  exploreRoute,
])
