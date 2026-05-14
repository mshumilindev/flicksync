import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import BookmarkRoundedIcon from '@mui/icons-material/BookmarkRounded'
import BlockRoundedIcon from '@mui/icons-material/BlockRounded'
import ExploreRoundedIcon from '@mui/icons-material/ExploreRounded'
import TheaterComedyRoundedIcon from '@mui/icons-material/TheaterComedyRounded'
import GroupRoundedIcon from '@mui/icons-material/GroupRounded'
import HomeRoundedIcon from '@mui/icons-material/HomeRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded'
import PlaylistAddCheckRoundedIcon from '@mui/icons-material/PlaylistAddCheckRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded'
import VolumeOffRoundedIcon from '@mui/icons-material/VolumeOffRounded'
import VolumeUpRoundedIcon from '@mui/icons-material/VolumeUpRounded'
import RssFeedRoundedIcon from '@mui/icons-material/RssFeedRounded'
import {
  Avatar,
  Badge,
  Box,
  CircularProgress,
  ClickAwayListener,
  Divider,
  Drawer,
  InputBase,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Skeleton,
  Typography,
} from '@mui/material'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import { startTransition, useDeferredValue, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import ostSrc from '@/assets/ost.wav'
import { signOutUser } from '@/features/auth/api'
import {
  prefetchActorDetailsQuery,
  prefetchMediaEnhancementsQuery,
  prefetchMediaDetailsQuery,
  preloadActorPageModule,
  preloadDetailsPageModule,
  useCatalogSearchQuery,
} from '@/features/discover/queries'
import type { CatalogProvider, HomeMediaItem, MediaDetails, MediaType, SearchActorItem } from '@/features/discover/types'
import {
  useToggleAbandonedMutation,
  useToggleConsumedMutation,
  useToggleFavouriteMutation,
  useToggleWishlistMutation,
  useUserLibraryQuery,
} from '@/features/library/queries'
import { useLibraryActionStore } from '@/lib/store/libraryActionStore'
import {
  useMarkNotificationReadMutation,
  useRecentNotificationsQuery,
  useUpdateUserPreferencesMutation,
  useUserProfileQuery,
} from '@/features/social/queries'
import { useAuthStore } from '@/lib/store/authStore'
import { getLanguageFlag, LANGUAGE_OPTIONS, resolveBrowserLanguage, resolveSupportedLanguage } from '@/shared/i18n/locales'
import { floatingControlButtonSx } from '@/shared/ui/controls/controlButtonStyles'
import { toHighQualityGoogleProfileImage } from '@/shared/ui/images/googleProfileImage'
import { Tooltip } from '@/shared/ui/Tooltip'
import { RatingsRow } from '@/shared/ui/ratings/RatingsRow'
import { getSizedMediaImageUrl } from '@/shared/ui/images/mediaImage'

const OST_VOLUME = 0.38

const toYearNumber = (year: string | null) => Number(year ?? 0) || 0
const getNormalizedRating = (rating: number | null, scale: number) =>
  rating == null || scale <= 0 ? 0 : rating / scale
const normalizeSearchText = (value: string | null | undefined) =>
  (value ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const toMediaDetails = (item: HomeMediaItem): MediaDetails => ({
  provider: item.provider,
  mediaType: item.mediaType,
  sourceId: item.sourceId,
  title: item.title,
  tagline: '',
  description: item.description,
  imageUrl: item.imageUrl,
  backdropUrl: item.imageUrl,
  year: item.year,
  releaseDate: item.releaseDate,
  released: item.released,
  runtimeMinutes: item.runtimeMinutes,
  rating: item.rating,
  ratingScale: item.ratingScale,
  ratingSource: item.ratingSource,
  secondaryRatings: item.secondaryRatings ?? [],
  genres: [],
  status: null,
  runtime: null,
  platforms: item.platforms,
  seasons: [],
  developerName: null,
  developerIconUrl: null,
  watchLink: null,
  watchLabel: null,
  trailerUrl: null,
  cast: [],
  warnings: [],
  highlights: [],
  metadata: [],
  relatedTitles: null,
})

const getLibraryRecordId = (item: HomeMediaItem) => `${item.provider}_${item.mediaType}_${item.sourceId}`

const searchActionButtonSx = {
  width: 28,
  height: 28,
  borderRadius: '10px',
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(255,255,255,0.06)',
  color: 'rgba(255,255,255,0.82)',
  opacity: 0.82,
  transition: 'opacity 160ms ease, background 160ms ease, border-color 160ms ease, transform 160ms ease',
  '&:hover': {
    opacity: 1,
    background: 'rgba(255,255,255,0.12)',
    borderColor: 'rgba(255,214,168,0.2)',
    transform: 'translateY(-1px)',
  },
  '&.is-active': {
    background: 'linear-gradient(135deg, rgba(98,222,142,0.92) 0%, rgba(42,185,108,0.92) 100%)',
    color: '#07110b',
  },
  '&.is-danger-active': {
    background: 'linear-gradient(135deg, rgba(255,115,115,0.96) 0%, rgba(212,39,57,0.96) 100%)',
    color: '#fff4f4',
  },
} as const

const menuItems = [
  { key: 'home', to: '/', icon: HomeRoundedIcon },
  { key: 'wishlist', to: '/wishlist', icon: PlaylistAddCheckRoundedIcon },
  { key: 'favourites', to: '/favourites', icon: RssFeedRoundedIcon },
  { key: 'favouriteActors', to: '/favourite-actors', icon: TheaterComedyRoundedIcon },
  { key: 'friendsPicks', to: '/friends-picks', icon: GroupRoundedIcon },
  { key: 'calendar', to: '/calendar', icon: CalendarMonthRoundedIcon },
  { key: 'explore', to: '/explore', icon: ExploreRoundedIcon },
] as const

export const TopRightControls = () => {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)

  const [isMuted, setIsMuted] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [debouncedSearchValue, setDebouncedSearchValue] = useState('')
  const deferredSearchValue = useDeferredValue(debouncedSearchValue)
  const searchQuery = useCatalogSearchQuery(deferredSearchValue, 1)
  const notificationsQuery = useRecentNotificationsQuery(user?.uid ?? null)
  const markNotificationReadMutation = useMarkNotificationReadMutation(user?.uid ?? null)
  const libraryQuery = useUserLibraryQuery(user?.uid ?? null)
  const toggleWishlistMutation = useToggleWishlistMutation(user?.uid ?? null)
  const toggleFavouriteMutation = useToggleFavouriteMutation(user?.uid ?? null)
  const toggleConsumedMutation = useToggleConsumedMutation(user?.uid ?? null)
  const toggleAbandonedMutation = useToggleAbandonedMutation(user?.uid ?? null)
  const profileQuery = useUserProfileQuery(user?.uid ?? null)
  const updatePreferencesMutation = useUpdateUserPreferencesMutation(user?.uid ?? null)
  const effectiveMuted = typeof profileQuery.data?.soundtrackMuted === 'boolean'
    ? profileQuery.data.soundtrackMuted
    : isMuted

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearchValue(searchValue)
    }, 220)

    return () => {
      window.clearTimeout(timeout)
    }
  }, [searchValue])

  useEffect(() => {
    const audio = audioRef.current

    if (!audio) {
      return
    }

    audio.loop = true
    audio.preload = 'none'
    audio.volume = OST_VOLUME
    audio.muted = effectiveMuted
  }, [effectiveMuted])

  useEffect(() => {
    const preferredLanguage = resolveSupportedLanguage(profileQuery.data?.preferredLanguage) ?? resolveBrowserLanguage()

    if (i18n.resolvedLanguage !== preferredLanguage && i18n.language !== preferredLanguage) {
      void i18n.changeLanguage(preferredLanguage)
    }
  }, [i18n, profileQuery.data?.preferredLanguage])

  const handleFirstInteraction = useEffectEvent(async () => {
    const audio = audioRef.current

    if (!audio || effectiveMuted) {
      return
    }

    try {
      await audio.play()
    } catch {
      // autoplay policy
    }
  })

  useEffect(() => {
    const audio = audioRef.current

    if (!audio || effectiveMuted) {
      return
    }

    void audio.play().catch(() => {
      // autoplay policy
    })
  }, [effectiveMuted])

  useEffect(() => {
    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true })
    window.addEventListener('keydown', handleFirstInteraction)
    window.addEventListener('touchstart', handleFirstInteraction, { passive: true })

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction)
      window.removeEventListener('keydown', handleFirstInteraction)
      window.removeEventListener('touchstart', handleFirstInteraction)
    }
  }, [])

  const handleToggleMute = async () => {
    const audio = audioRef.current

    if (!audio) {
      return
    }

    const nextMuted = !effectiveMuted

    setIsMuted(nextMuted)
    audio.muted = nextMuted

    if (user?.uid) {
      void updatePreferencesMutation.mutateAsync({
        soundtrackMuted: nextMuted,
      })
    }

    if (!nextMuted) {
      try {
        await audio.play()
      } catch {
        // autoplay policy
      }
    }
  }

  const handleLogout = async () => {
    if (isLoggingOut) {
      return
    }

    try {
      setIsLoggingOut(true)
      await signOutUser()
    } finally {
      setIsLoggingOut(false)
    }
  }

  const shouldShowLogout = isAuthResolved && Boolean(user)
  const shouldShowSearchResults = deferredSearchValue.trim().length >= 3
  const notifications = notificationsQuery.data ?? []
  const unreadCount = notifications.filter((item) => !item.readAt).length
  const resolvedLanguage = resolveSupportedLanguage(profileQuery.data?.preferredLanguage) ?? resolveSupportedLanguage(i18n.resolvedLanguage) ?? 'en'
  const groupedSearchResults = useMemo(() => {
    const searchResults = searchQuery.data?.media ?? []
    const actorResults = searchQuery.data?.actors ?? []
    const normalizedQuery = normalizeSearchText(deferredSearchValue)
    const queryTokens = normalizedQuery.split(' ').filter(Boolean)
    const getItemPriorityScore = (item: (typeof searchResults)[number]) =>
      (item.popularity ?? 0) * 1000 +
      getNormalizedRating(item.rating, item.ratingScale) * 100 +
      toYearNumber(item.year)
    const getTextMatchScore = (item: (typeof searchResults)[number]) => {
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

    const isStrongResult = (item: (typeof searchResults)[number]) => {
      const normalizedRating = getNormalizedRating(item.rating, item.ratingScale)
      return item.provider === 'rawg' ? normalizedRating >= 0.74 : normalizedRating >= 0.68
    }

    const sorted = [...searchResults].sort(
      (left, right) =>
        getTextMatchScore(right) - getTextMatchScore(left) ||
        getItemPriorityScore(right) - getItemPriorityScore(left),
    )
    const directMatches = sorted.filter((item) => getTextMatchScore(item) >= 5000)
    const strongResults = sorted.filter(
      (item) => isStrongResult(item) && !directMatches.some((match) => match.id === item.id),
    )
    const fallbackResults = sorted.filter(
      (item) =>
        !directMatches.some((match) => match.id === item.id) &&
        !strongResults.some((match) => match.id === item.id),
    )
    const byScore = [...directMatches, ...strongResults, ...fallbackResults]

    return {
      tv: byScore.filter((item) => item.mediaType === 'tv').slice(0, 3),
      movie: byScore.filter((item) => item.mediaType === 'movie').slice(0, 3),
      game: byScore.filter((item) => item.mediaType === 'game').slice(0, 3),
      actors: actorResults.slice(0, 3),
    }
  }, [deferredSearchValue, searchQuery.data])
  const submittedSearchQuery = (searchValue.trim() || deferredSearchValue.trim()).trim()
  const libraryRecordsById = useMemo(
    () => new Map((libraryQuery.data ?? []).map((item) => [item.id, item])),
    [libraryQuery.data],
  )
  const isLibraryActionPending = useLibraryActionStore((state) => state.isPending)
  const clearSearch = () => {
    startTransition(() => {
      setSearchValue('')
      setDebouncedSearchValue('')
    })
  }
  const openSearchResult = (item: {
    provider: CatalogProvider
    mediaType: MediaType
    sourceId: string
  }) => {
    void preloadDetailsPageModule()
    void prefetchMediaDetailsQuery(item.provider, item.mediaType, item.sourceId)
    void prefetchMediaEnhancementsQuery(item.provider, item.mediaType, item.sourceId)

    void navigate({
      to: '/title/$provider/$mediaType/$sourceId',
      params: {
        provider: item.provider,
        mediaType: item.mediaType,
        sourceId: item.sourceId,
      },
    })
    clearSearch()
  }
  const openActorResult = (item: SearchActorItem) => {
    void preloadActorPageModule()
    void prefetchActorDetailsQuery(item.sourceId)
    void navigate({
      to: '/person/$sourceId',
      params: {
        sourceId: item.sourceId,
      },
    })
    clearSearch()
  }
  const profilePhotoUrl = toHighQualityGoogleProfileImage(user?.photoURL ?? null, 256)

  useEffect(() => {
    if (!shouldShowSearchResults) {
      return
    }

    void preloadDetailsPageModule()
    void preloadActorPageModule()

    groupedSearchResults.tv
      .concat(groupedSearchResults.movie, groupedSearchResults.game)
      .forEach((item) => {
        void prefetchMediaDetailsQuery(item.provider, item.mediaType, item.sourceId)
        void prefetchMediaEnhancementsQuery(item.provider, item.mediaType, item.sourceId)
      })

    groupedSearchResults.actors.slice(0, 3).forEach((item) => {
      void prefetchActorDetailsQuery(item.sourceId)
    })
  }, [groupedSearchResults, shouldShowSearchResults])

  if (pathname === '/auth') {
    return null
  }

  return (
    <>
      <audio ref={audioRef} src={ostSrc} loop preload="none" playsInline />

      <Box
        sx={{
          position: 'fixed',
          top: 20,
          left: 20,
          zIndex: 20,
        }}
      >
        <Tooltip title={t('nav.openMenu')}>
          <IconButton
            onClick={() => {
              setIsDrawerOpen(true)
            }}
            aria-label={t('nav.openMenu')}
            sx={floatingControlButtonSx}
          >
            <MenuRoundedIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Box
        sx={{
          position: 'fixed',
          top: 20,
          right: 20,
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          maxWidth: 'calc(100vw - 40px)',
        }}
      >
        <ClickAwayListener
          onClickAway={() => {
            clearSearch()
          }}
        >
          <Box sx={{ position: 'relative' }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                minWidth: { xs: 0, sm: 280 },
                width: { xs: 'min(68vw, 260px)', sm: 'auto' },
                pl: 1.5,
                pr: 0.75,
                borderRadius: '18px',
                border: '1px solid rgba(255,255,255,0.08)',
                background:
                  'radial-gradient(circle at 30% 30%, rgba(255,122,26,0.16), rgba(124,70,255,0.08) 45%, rgba(9,13,20,0.82) 100%)',
                backdropFilter: 'blur(10px)',
              }}
            >
              <SearchRoundedIcon sx={{ color: 'rgba(255,255,255,0.66)' }} />
              <InputBase
                value={searchValue}
                onChange={(event) => {
                  setSearchValue(event.target.value)
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' || searchValue.trim().length < 3) {
                    return
                  }

                  const submittedQuery = submittedSearchQuery
                  if (submittedQuery.length < 3) {
                    return
                  }
                  clearSearch()
                  void navigate({
                    to: '/search/$query',
                    params: { query: submittedQuery },
                  })
                }}
                placeholder={t('search.placeholder')}
                sx={{
                  flex: 1,
                  color: 'rgba(255,255,255,0.92)',
                  '& input::placeholder': {
                    color: 'rgba(255,255,255,0.46)',
                    opacity: 1,
                  },
                }}
              />
            </Box>

            {shouldShowSearchResults ? (
              <Box
                sx={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  right: 0,
                  width: { xs: 'min(88vw, 340px)', sm: 360 },
                  borderRadius: '22px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background:
                    'linear-gradient(180deg, rgba(8, 12, 18, 0.98) 0%, rgba(9, 13, 21, 0.97) 100%)',
                  backdropFilter: 'blur(16px)',
                  overflow: 'hidden',
                }}
              >
                <Box sx={{ p: 1.25 }}>
                  {searchQuery.isLoading ? (
                    <Box sx={{ display: 'grid', gap: 0.9 }}>
                      {Array.from({ length: 4 }).map((_, index) => (
                          <Box
                            key={index}
                            sx={{
                              display: 'grid',
                              gridTemplateColumns: '38px minmax(0, 1fr) 116px',
                              gap: 1,
                              alignItems: 'center',
                              p: 0.8,
                            }}
                          >
                            <Skeleton variant="rounded" width={38} height={52} sx={{ borderRadius: '9px' }} />
                            <Box sx={{ minWidth: 0 }}>
                              <Skeleton variant="text" width="76%" height={18} />
                              <Skeleton variant="rounded" width={74} height={12} sx={{ mt: 0.5, borderRadius: '999px' }} />
                              <Skeleton variant="text" width="38%" height={14} sx={{ mt: 0.55 }} />
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.45 }}>
                              {Array.from({ length: 3 }).map((__, actionIndex) => (
                                <Skeleton
                                  key={actionIndex}
                                  variant="rounded"
                                  width={28}
                                  height={28}
                                  sx={{ borderRadius: '10px' }}
                                />
                              ))}
                            </Box>
                          </Box>
                        ))}
                    </Box>
                  ) : null}

                  {!searchQuery.isLoading &&
                  groupedSearchResults.tv.length === 0 &&
                  groupedSearchResults.movie.length === 0 &&
                  groupedSearchResults.game.length === 0 &&
                  groupedSearchResults.actors.length === 0 ? (
                    <Typography color="text.secondary">{t('search.emptyShort')}</Typography>
                  ) : null}

                  {!searchQuery.isLoading &&
                    [
                      { key: 'tv', title: t('search.sections.series'), items: groupedSearchResults.tv },
                      { key: 'movie', title: t('search.sections.movies'), items: groupedSearchResults.movie },
                      { key: 'game', title: t('search.sections.games'), items: groupedSearchResults.game },
                      { key: 'actors', title: t('search.sections.actors'), items: groupedSearchResults.actors },
                    ]
                      .filter((group) => group.items.length > 0)
                      .map((group, index) => (
                        <Box key={group.key}>
                          {index > 0 ? (
                            <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.08)' }} />
                          ) : null}
                          <Typography
                            sx={{
                              px: 1,
                              pb: 0.5,
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              letterSpacing: '0.12em',
                              textTransform: 'uppercase',
                              color: 'rgba(255,255,255,0.54)',
                            }}
                          >
                            {group.title}
                          </Typography>

                          {group.items.map((item) => {
                            const isActorGroup = group.key === 'actors'
                            const actorItem = isActorGroup ? (item as SearchActorItem) : null
                            const mediaItem = isActorGroup ? null : (item as HomeMediaItem)
                            const mediaRecord = mediaItem
                              ? libraryRecordsById.get(getLibraryRecordId(mediaItem))
                              : null
                            const targetKey = mediaItem
                              ? getLibraryRecordId(mediaItem)
                              : null
                            const mediaDetails = mediaItem ? toMediaDetails(mediaItem) : null
                            const consumedLabel =
                              mediaItem?.mediaType === 'game'
                                ? mediaRecord?.consumed
                                  ? t('details.actions.markUnplayed')
                                  : t('details.actions.markPlayed')
                                : mediaRecord?.consumed
                                  ? t('details.actions.markUnwatched')
                                  : t('details.actions.markWatched')
                            const abandonedLabel = mediaRecord?.abandoned
                              ? t('details.actions.restoreSeries')
                              : t('details.actions.abandonSeries')

                            return (
                              <Box
                                key={item.id}
                                role="button"
                                tabIndex={0}
                                onMouseEnter={() => {
                                  if (actorItem) {
                                    void preloadActorPageModule()
                                    void prefetchActorDetailsQuery(actorItem.sourceId)
                                    return
                                  }

                                  if (mediaItem) {
                                    void preloadDetailsPageModule()
                                    void prefetchMediaDetailsQuery(
                                      mediaItem.provider,
                                      mediaItem.mediaType,
                                      mediaItem.sourceId,
                                    )
                                    void prefetchMediaEnhancementsQuery(
                                      mediaItem.provider,
                                      mediaItem.mediaType,
                                      mediaItem.sourceId,
                                    )
                                  }
                                }}
                                onFocus={() => {
                                  if (actorItem) {
                                    void preloadActorPageModule()
                                    void prefetchActorDetailsQuery(actorItem.sourceId)
                                    return
                                  }

                                  if (mediaItem) {
                                    void preloadDetailsPageModule()
                                    void prefetchMediaDetailsQuery(
                                      mediaItem.provider,
                                      mediaItem.mediaType,
                                      mediaItem.sourceId,
                                    )
                                    void prefetchMediaEnhancementsQuery(
                                      mediaItem.provider,
                                      mediaItem.mediaType,
                                      mediaItem.sourceId,
                                    )
                                  }
                                }}
                                onMouseDown={(event) => {
                                  event.preventDefault()
                                  if (actorItem) {
                                    void preloadActorPageModule()
                                    void prefetchActorDetailsQuery(actorItem.sourceId)
                                    return
                                  }

                                  if (mediaItem) {
                                    void preloadDetailsPageModule()
                                    void prefetchMediaDetailsQuery(
                                      mediaItem.provider,
                                      mediaItem.mediaType,
                                      mediaItem.sourceId,
                                    )
                                    void prefetchMediaEnhancementsQuery(
                                      mediaItem.provider,
                                      mediaItem.mediaType,
                                      mediaItem.sourceId,
                                    )
                                  }
                                }}
                                onClick={() => {
                                  if (actorItem) {
                                    openActorResult(actorItem)
                                    return
                                  }

                                  if (mediaItem) {
                                    openSearchResult(mediaItem)
                                  }
                                }}
                                onKeyDown={(event) => {
                                  if (event.key !== 'Enter' && event.key !== ' ') {
                                    return
                                  }

                                  event.preventDefault()
                                  if (actorItem) {
                                    openActorResult(actorItem)
                                    return
                                  }

                                  if (mediaItem) {
                                    openSearchResult(mediaItem)
                                  }
                                }}
                                sx={{
                                  width: '100%',
                                  display: 'grid',
                                  gridTemplateColumns: '38px minmax(0, 1fr) 28px',
                                  gap: 1,
                                  alignItems: 'center',
                                  p: 0.8,
                                  borderRadius: '12px',
                                  background: 'transparent',
                                  color: 'inherit',
                                  textAlign: 'left',
                                  cursor: 'pointer',
                                  '&:hover': {
                                    background: 'rgba(255,255,255,0.04)',
                                  },
                                  '&:focus-visible': {
                                    outline: '1px solid rgba(255,214,168,0.34)',
                                    outlineOffset: 1,
                                  },
                                }}
                              >
                                {item.imageUrl ? (
                                  <Box
                                    component="img"
                                    src={getSizedMediaImageUrl(item.imageUrl, 'w92') ?? item.imageUrl}
                                    alt={actorItem?.name ?? mediaItem?.title ?? ''}
                                    loading="lazy"
                                    decoding="async"
                                    sx={{
                                      width: 38,
                                      height: 52,
                                      objectFit: 'cover',
                                      borderRadius: '9px',
                                    }}
                                  />
                                ) : (
                                  <Box
                                    sx={{
                                      width: 38,
                                      height: 52,
                                      borderRadius: '9px',
                                      background:
                                        'radial-gradient(circle at top, rgba(255,122,26,0.24) 0%, rgba(255,122,26,0) 38%), linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.015) 100%)',
                                    }}
                                  />
                                )}

                                <Box sx={{ minWidth: 0 }}>
                                  <Typography
                                    sx={{
                                      fontSize: '0.84rem',
                                      fontWeight: 700,
                                      lineHeight: 1.2,
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                    }}
                                  >
                                    {actorItem?.name ?? mediaItem?.title ?? ''}
                                  </Typography>
                                  <Box sx={{ mt: 0.35, display: 'grid', gap: 0.45 }}>
                                    {mediaItem?.rating ? (
                                      <Box
                                        sx={{
                                          transform: 'scale(0.67)',
                                          transformOrigin: 'left center',
                                          width: 'fit-content',
                                          mt: '-2px',
                                          mb: '-2px',
                                        }}
                                      >
                                        <RatingsRow
                                          primaryRating={mediaItem.rating}
                                          primaryScale={mediaItem.ratingScale}
                                          primarySource={mediaItem.ratingSource}
                                          secondaryRatings={mediaItem.secondaryRatings}
                                          size="small"
                                        />
                                      </Box>
                                    ) : null}
                                    <Typography color="text.secondary" sx={{ fontSize: '0.72rem', lineHeight: 1.2 }}>
                                      {actorItem
                                        ? actorItem.knownForDepartment ?? t('actor.eyebrow')
                                        : mediaItem?.year ?? t('search.noYear')}
                                    </Typography>
                                  </Box>
                                </Box>

                                {mediaItem && mediaDetails ? (
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      flexDirection: 'row',
                                      alignItems: 'center',
                                      gap: 0.45,
                                      justifySelf: 'end',
                                      width: 116,
                                      justifyContent: 'flex-end',
                                    }}
                                    onClick={(event) => {
                                      event.stopPropagation()
                                    }}
                                    onMouseDown={(event) => {
                                      event.stopPropagation()
                                    }}
                                  >
                                    {mediaItem.released ? (
                                      <Tooltip
                                        title={
                                          mediaRecord?.isFavourite
                                            ? t('details.actions.removeFavourite')
                                            : t('details.actions.favourite')
                                        }
                                      >
                                        <IconButton
                                         size="small"
                                          className={mediaRecord?.isFavourite ? 'is-active' : undefined}
                                          sx={searchActionButtonSx}
                                          disabled={targetKey ? isLibraryActionPending(targetKey, 'favourite') : false}
                                          onClick={(event) => {
                                            event.preventDefault()
                                            event.stopPropagation()
                                            void toggleFavouriteMutation.mutateAsync(mediaDetails)
                                          }}
                                        >
                                          {targetKey && isLibraryActionPending(targetKey, 'favourite') ? (
                                            <CircularProgress size={12} thickness={5} sx={{ color: 'currentColor' }} />
                                          ) : (
                                            <RssFeedRoundedIcon sx={{ fontSize: 15 }} />
                                          )}
                                        </IconButton>
                                      </Tooltip>
                                    ) : (
                                      <Tooltip
                                        title={
                                          mediaRecord?.isWishlisted
                                            ? t('details.actions.removeWishlist')
                                            : t('details.actions.wishlist')
                                        }
                                      >
                                        <IconButton
                                         size="small"
                                          className={mediaRecord?.isWishlisted ? 'is-active' : undefined}
                                          sx={searchActionButtonSx}
                                          disabled={targetKey ? isLibraryActionPending(targetKey, 'wishlist') : false}
                                          onClick={(event) => {
                                            event.preventDefault()
                                            event.stopPropagation()
                                            void toggleWishlistMutation.mutateAsync(mediaDetails)
                                          }}
                                        >
                                          {targetKey && isLibraryActionPending(targetKey, 'wishlist') ? (
                                            <CircularProgress size={12} thickness={5} sx={{ color: 'currentColor' }} />
                                          ) : (
                                            <BookmarkRoundedIcon sx={{ fontSize: 15 }} />
                                          )}
                                        </IconButton>
                                      </Tooltip>
                                    )}

                                    {mediaItem.released && mediaRecord?.isFavourite ? (
                                      <Tooltip title={consumedLabel}>
                                        <IconButton
                                         size="small"
                                          className={mediaRecord.consumed ? 'is-active' : undefined}
                                          sx={searchActionButtonSx}
                                          disabled={targetKey ? isLibraryActionPending(targetKey, 'consumed') : false}
                                          onClick={(event) => {
                                            event.preventDefault()
                                            event.stopPropagation()
                                            void toggleConsumedMutation.mutateAsync(mediaDetails)
                                          }}
                                        >
                                          {targetKey && isLibraryActionPending(targetKey, 'consumed') ? (
                                            <CircularProgress size={12} thickness={5} sx={{ color: 'currentColor' }} />
                                          ) : (
                                            <TaskAltRoundedIcon sx={{ fontSize: 15 }} />
                                          )}
                                        </IconButton>
                                      </Tooltip>
                                    ) : null}

                                    {mediaItem.released &&
                                    mediaItem.mediaType === 'tv' &&
                                    mediaRecord?.isFavourite ? (
                                      <Tooltip title={abandonedLabel}>
                                        <IconButton
                                         size="small"
                                          className={mediaRecord.abandoned ? 'is-danger-active' : undefined}
                                          sx={searchActionButtonSx}
                                          disabled={targetKey ? isLibraryActionPending(targetKey, 'abandoned') : false}
                                          onClick={(event) => {
                                            event.preventDefault()
                                            event.stopPropagation()
                                            void toggleAbandonedMutation.mutateAsync(mediaDetails)
                                          }}
                                        >
                                          {targetKey && isLibraryActionPending(targetKey, 'abandoned') ? (
                                            <CircularProgress size={12} thickness={5} sx={{ color: 'currentColor' }} />
                                          ) : (
                                            <BlockRoundedIcon sx={{ fontSize: 15 }} />
                                          )}
                                        </IconButton>
                                      </Tooltip>
                                    ) : null}
                                  </Box>
                                ) : <Box sx={{ width: 116, height: 1, justifySelf: 'end' }} />}
                              </Box>
                            )
                          })}
                        </Box>
                      ))}
                </Box>

                <Divider />

                <Box sx={{ p: 1 }}>
                  <ListItemButton
                    onClick={() => {
                      const submittedQuery = submittedSearchQuery
                      if (submittedQuery.length < 3) {
                        return
                      }
                      clearSearch()
                      void navigate({
                        to: '/search/$query',
                        params: { query: submittedQuery },
                      })
                    }}
                    sx={{ borderRadius: '14px' }}
                  >
                    <ListItemText
                      primary={
                        <Typography sx={{ fontSize: '0.96rem', fontWeight: 700 }}>
                          {t('search.seeAll')}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                </Box>
              </Box>
            ) : null}
          </Box>
        </ClickAwayListener>

        <ClickAwayListener
          onClickAway={() => {
            setIsNotificationsOpen(false)
          }}
        >
          <Box sx={{ position: 'relative' }}>
            <Tooltip title={t('notifications.title')}>
              <IconButton
                onClick={() => {
                  setIsNotificationsOpen((value) => !value)
                }}
                aria-label={t('notifications.title')}
                sx={floatingControlButtonSx}
              >
                <Badge badgeContent={unreadCount} color="primary">
                  <NotificationsRoundedIcon />
                </Badge>
              </IconButton>
            </Tooltip>

            {isNotificationsOpen ? (
              <Box
                sx={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  right: 0,
                  width: 360,
                  borderRadius: '22px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background:
                    'linear-gradient(180deg, rgba(8, 12, 18, 0.98) 0%, rgba(9, 13, 21, 0.97) 100%)',
                  backdropFilter: 'blur(16px)',
                  overflow: 'hidden',
                }}
              >
                <Box sx={{ p: 1.25 }}>
                  {notifications.length === 0 ? (
                    <Typography color="text.secondary">{t('notifications.emptyShort')}</Typography>
                  ) : null}

                  {notifications.map((notification) => (
                    <Box
                      key={notification.id}
                      component="button"
                      onClick={() => {
                        void markNotificationReadMutation.mutateAsync(notification.id)
                        setIsNotificationsOpen(false)
                        if (notification.href) {
                          void navigate({ to: notification.href as never })
                        }
                      }}
                      sx={{
                        width: '100%',
                        display: 'grid',
                        gridTemplateColumns: '40px minmax(0, 1fr)',
                        gap: 1.25,
                        alignItems: 'start',
                        p: 1,
                        borderRadius: '14px',
                        border: 0,
                        background: notification.readAt ? 'transparent' : 'rgba(255,255,255,0.04)',
                        color: 'inherit',
                        textAlign: 'left',
                        cursor: 'pointer',
                        '&:hover': {
                          background: 'rgba(255,255,255,0.06)',
                        },
                      }}
                    >
                      <Avatar
                        src={notification.actorPhotoURL ?? undefined}
                        alt={notification.actorName ?? notification.title}
                        sx={{ width: 40, height: 40 }}
                      />
                      <div>
                        <Typography sx={{ fontWeight: 700 }}>{notification.title}</Typography>
                        <Typography color="text.secondary" variant="body2">
                          {notification.body}
                        </Typography>
                      </div>
                    </Box>
                  ))}
                </Box>

                <Divider />

                <Box sx={{ p: 1 }}>
                  <ListItemButton
                    onClick={() => {
                      setIsNotificationsOpen(false)
                      void navigate({ to: '/notifications' })
                    }}
                    sx={{ borderRadius: '14px' }}
                  >
                    <ListItemText
                      primary={
                        <Typography sx={{ fontSize: '0.96rem', fontWeight: 700 }}>
                          {t('notifications.seeAll')}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                </Box>
              </Box>
            ) : null}
          </Box>
        </ClickAwayListener>

        <ClickAwayListener
          onClickAway={() => {
            setIsLanguageMenuOpen(false)
          }}
        >
          <Box sx={{ position: 'relative' }}>
            <Tooltip title={t('language.change')}>
              <IconButton
                onClick={() => {
                  setIsLanguageMenuOpen((value) => !value)
                }}
                aria-label={t('language.change')}
                sx={{
                  ...floatingControlButtonSx,
                  gap: 0.7,
                  px: 1.2,
                  width: 'auto',
                  minWidth: 0,
                  borderRadius: '999px',
                }}
              >
                <Box component="span" aria-hidden="true" sx={{ fontSize: '1rem', lineHeight: 1 }}>
                  {getLanguageFlag(resolvedLanguage)}
                </Box>
                <Typography
                  component="span"
                  sx={{
                    fontSize: '0.66rem',
                    fontWeight: 800,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: 'rgba(255,255,255,0.88)',
                  }}
                >
                  {resolvedLanguage}
                </Typography>
              </IconButton>
            </Tooltip>

            {isLanguageMenuOpen ? (
              <Box
                sx={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  right: 0,
                  width: 154,
                  maxHeight: 320,
                  overflowY: 'auto',
                  borderRadius: '22px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background:
                    'linear-gradient(180deg, rgba(8, 12, 18, 0.98) 0%, rgba(9, 13, 21, 0.97) 100%)',
                  backdropFilter: 'blur(16px)',
                  overflowX: 'hidden',
                }}
              >
                <Box sx={{ p: 1 }}>
                  {LANGUAGE_OPTIONS.map((option) => {
                    const isSelected = option.code === resolvedLanguage

                    return (
                      <ListItemButton
                        key={option.code}
                        onClick={() => {
                          setIsLanguageMenuOpen(false)
                          void i18n.changeLanguage(option.code)

                          if (user?.uid) {
                            void updatePreferencesMutation.mutateAsync({
                              preferredLanguage: option.code,
                            })
                          }
                        }}
                        selected={isSelected}
                        sx={{
                          borderRadius: '12px',
                          minHeight: 34,
                          px: 1,
                          py: 0.45,
                          mb: 0.2,
                        }}
                      >
                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: '20px minmax(0, 1fr)',
                            alignItems: 'center',
                            gap: 0.8,
                            width: '100%',
                          }}
                        >
                          <Box component="span" aria-hidden="true" sx={{ fontSize: '0.95rem', lineHeight: 1 }}>
                            {getLanguageFlag(option.code)}
                          </Box>
                          <Typography
                            sx={{
                              color: 'rgba(248,250,252,0.94)',
                              fontSize: '0.78rem',
                              lineHeight: 1.1,
                              fontWeight: isSelected ? 800 : 700,
                              letterSpacing: '0.04em',
                              textTransform: 'uppercase',
                            }}
                          >
                            {option.code}
                          </Typography>
                        </Box>
                      </ListItemButton>
                    )
                  })}
                </Box>
              </Box>
            ) : null}
          </Box>
        </ClickAwayListener>

        <Tooltip title={t(effectiveMuted ? 'audio.unmute' : 'audio.mute')}>
          <IconButton
            onClick={() => {
              void handleToggleMute()
            }}
            aria-label={t(effectiveMuted ? 'audio.unmute' : 'audio.mute')}
            sx={floatingControlButtonSx}
          >
            {effectiveMuted ? <VolumeOffRoundedIcon /> : <VolumeUpRoundedIcon />}
          </IconButton>
        </Tooltip>

        {shouldShowLogout ? (
          <Tooltip title={t('profile.title')}>
            <IconButton
              onClick={() => {
                void navigate({ to: '/profile' })
              }}
              aria-label={t('profile.title')}
              sx={{ ...floatingControlButtonSx, p: 0.5, overflow: 'hidden' }}
            >
              {profilePhotoUrl ? (
                <Avatar
                  src={profilePhotoUrl}
                  alt={user?.displayName ?? 'Profile'}
                  slotProps={{ img: { referrerPolicy: 'no-referrer', loading: 'eager' } }}
                  sx={{ width: 32, height: 32 }}
                />
              ) : (
                <Avatar sx={{ width: 32, height: 32 }}>
                  {(user?.displayName ?? 'U').slice(0, 1).toUpperCase()}
                </Avatar>
              )}
            </IconButton>
          </Tooltip>
        ) : null}

        {shouldShowLogout ? (
          <Tooltip title={t('auth.logout')}>
            <span>
              <IconButton
                onClick={() => {
                  void handleLogout()
                }}
                aria-label={t('auth.logout')}
                disabled={isLoggingOut}
                sx={floatingControlButtonSx}
              >
                <LogoutRoundedIcon />
              </IconButton>
            </span>
          </Tooltip>
        ) : null}
      </Box>

      <Drawer
        anchor="left"
        open={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false)
        }}
        slotProps={{
          paper: {
            sx: {
              width: 320,
              padding: '24px 18px',
              background:
                'linear-gradient(180deg, rgba(7, 10, 16, 0.98) 0%, rgba(10, 14, 22, 0.97) 100%)',
              borderRight: '1px solid rgba(255,255,255,0.06)',
              backdropFilter: 'blur(18px)',
            },
          },
        }}
      >
        <Typography
          variant="overline"
          sx={{
            letterSpacing: '0.16em',
            color: 'rgba(255,255,255,0.46)',
            px: 1.5,
            mb: 1.5,
          }}
        >
          {t('nav.menu')}
        </Typography>

        <List sx={{ display: 'grid', gap: 0.75 }}>
          {menuItems.map((item) => {
            const Icon = item.icon
            const isSelected = pathname === item.to

            return (
              <ListItemButton
                key={item.key}
                selected={isSelected}
                onClick={() => {
                  setIsDrawerOpen(false)
                  void navigate({ to: item.to })
                }}
                sx={{
                  borderRadius: '18px',
                  minHeight: 58,
                  px: 1.5,
                  background: isSelected
                    ? 'linear-gradient(180deg, rgba(255, 122, 26, 0.18) 0%, rgba(255, 122, 26, 0.08) 100%)'
                    : 'transparent',
                  border: '1px solid rgba(255,255,255,0.04)',
                  '&:hover': {
                    background:
                      'linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
                  },
                  '&.Mui-selected': {
                    background:
                      'linear-gradient(180deg, rgba(255, 122, 26, 0.18) 0%, rgba(255, 122, 26, 0.08) 100%)',
                    borderColor: 'rgba(255,122,26,0.14)',
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: 'rgba(255,255,255,0.88)' }}>
                  <Icon />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography sx={{ fontSize: '1rem', fontWeight: 600 }}>
                      {t(`nav.items.${item.key}`)}
                    </Typography>
                  }
                />
              </ListItemButton>
            )
          })}
        </List>
      </Drawer>
    </>
  )
}
