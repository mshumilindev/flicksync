import { useEffect, useState } from 'react'
import { Box, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import { useRouterState } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { buildFunFact } from '@/features/library/funFacts'
import { useUserLibraryQuery } from '@/features/library/queries'
import { useLibrarySummaryQuery } from '@/features/library/queries'
import { useAuthStore } from '@/lib/store/authStore'
import { formatCompactDuration } from '@/shared/i18n/formatters'
import { Card } from '@/shared/ui/Card'

const Wrap = styled(Box)({
  width: '100%',
  maxWidth: '1320px',
  margin: '84px auto 0',
  padding: '0 24px',
})

const Grid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gap: '12px',
  gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
  [theme.breakpoints.down('lg')]: {
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  },
  [theme.breakpoints.down('sm')]: {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  },
}))

const StatCard = styled(Card)({
  padding: '16px 18px',
})

type CityState = {
  name: string
  lat: number
  lng: number
} | null

export const LibraryOverview = () => {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const summaryQuery = useLibrarySummaryQuery(user?.uid ?? null)
  const libraryQuery = useUserLibraryQuery(user?.uid ?? null)
  const [city, setCity] = useState<CityState>(null)
  const unknownCityLabel = t('overview.unknownCity')

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
          )
          const data = (await response.json()) as {
            address?: { city?: string; town?: string; village?: string }
          }
          const name =
            data.address?.city ?? data.address?.town ?? data.address?.village ?? unknownCityLabel

          setCity({
            name,
            lat: latitude,
            lng: longitude,
          })
        } catch {
          setCity({
            name: unknownCityLabel,
            lat: latitude,
            lng: longitude,
          })
        }
      },
      () => {
        setCity(null)
      },
    )
  }, [unknownCityLabel])

  if (!user || pathname === '/auth' || pathname === '/') {
    return null
  }

  if (summaryQuery.isLoading || !summaryQuery.data) {
    return null
  }

  const summary = summaryQuery.data
  const hasTrackedItems = (libraryQuery.data ?? []).some(
    (item) => item.isFavourite || item.isWishlisted,
  )
  const stats = [
    { label: t('overview.followedShows'), value: summary.followedShows },
    { label: t('overview.watchedEpisodes'), value: summary.watchedEpisodes },
    { label: t('overview.unwatchedEpisodes'), value: summary.unwatchedEpisodes },
    { label: t('overview.watchedMovies'), value: summary.watchedMovies },
    { label: t('overview.unwatchedMovies'), value: summary.unwatchedMovies },
    { label: t('overview.gamesPlayed'), value: summary.gamesPlayed },
    { label: t('overview.gamesToPlay'), value: summary.gamesToPlay },
    { label: t('overview.wishlistedSeries'), value: summary.wishlistedSeries },
    { label: t('overview.wishlistedMovies'), value: summary.wishlistedMovies },
    { label: t('overview.wishlistedGames'), value: summary.wishlistedGames },
  ].filter((stat) => stat.value > 0)
  const timeStats = [
    { label: t('overview.moviesWatchTime'), value: summary.moviesWatchMinutes },
    { label: t('overview.seriesWatchTime'), value: summary.seriesWatchMinutes },
    {
      label: t('overview.totalWatchTime'),
      value: summary.moviesWatchMinutes + summary.seriesWatchMinutes,
    },
  ].filter((stat) => stat.value > 0)
  const funFact = buildFunFact(summary, city, t)

  if (!hasTrackedItems || (stats.length === 0 && !funFact)) {
    return null
  }

  return (
    <Wrap>
      <Grid>
        {stats.map((stat) => (
          <StatCard key={stat.label}>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
              {stat.value}
            </Typography>
            <Typography color="text.secondary">{stat.label}</Typography>
          </StatCard>
        ))}
        {timeStats.map((stat) => (
          <StatCard key={stat.label}>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
              {formatCompactDuration(stat.value, t, 2)}
            </Typography>
            <Typography color="text.secondary">{stat.label}</Typography>
          </StatCard>
        ))}
      </Grid>

      {funFact ? (
        <StatCard sx={{ mt: 1.5 }}>
          <Typography variant="subtitle2" color="text.secondary">
            {t('overview.watchTimeStory')}
          </Typography>
          <Typography sx={{ mt: 1 }}>{funFact.text}</Typography>
        </StatCard>
      ) : null}
    </Wrap>
  )
}
