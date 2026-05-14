import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import { useQuery } from '@tanstack/react-query'
import { Box, CircularProgress, Skeleton, Typography } from '@mui/material'
import { Navigate, useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { fetchMediaShellDetails, fetchSeasonDetails } from '@/features/discover/api'
import type { HomeMediaItem } from '@/features/discover/types'
import {
  prefetchMediaEnhancementsQuery,
  prefetchMediaDetailsQuery,
  prefetchSeasonDetailsQuery,
  getDiscoveryLanguageKey,
  useDiscoveryLanguage,
  preloadDetailsPageModule,
  preloadEpisodePageModule,
  preloadSeasonPageModule,
} from '@/features/discover/queries'
import { useUserLibraryQuery } from '@/features/library/queries'
import type { UserMediaRecord } from '@/features/library/types'
import { useAuthStore } from '@/lib/store/authStore'
import { queryClient } from '@/lib/query/queryClient'
import {
  CalendarGrid,
  Content,
  DayCell,
  EntriesList,
  EntryBody,
  EntryButton,
  EntryFallback,
  EntryImage,
  EntryMeta,
  EntryMutedContent,
  HeaderCard,
  MonthButton,
  MonthRow,
  MonthTitle,
  PageRoot,
  WatchedBadge,
  WeekdayCell,
} from '@/pages/calendar/CalendarPage.styles'
import { useSensitiveContentGate } from '@/shared/ui/notices/useSensitiveContentGate'
import { getSizedMediaImageUrl } from '@/shared/ui/images/mediaImage'

const getMonthDateBounds = (monthKey: string) => {
  const [year, month] = monthKey.split('-').map(Number)
  const monthStart = `${monthKey}-01`
  const monthEndDate = new Date(Date.UTC(year, month, 0))
  const monthEnd = monthEndDate.toISOString().slice(0, 10)

  return { monthStart, monthEnd }
}

const getMonthGridDays = (currentMonth: Date) => {
  const monthStartOffset = (currentMonth.getUTCDay() + 6) % 7
  const daysInMonth = new Date(
    Date.UTC(currentMonth.getUTCFullYear(), currentMonth.getUTCMonth() + 1, 0),
  ).getUTCDate()
  const startOfGrid = new Date(currentMonth)
  startOfGrid.setUTCDate(1 - monthStartOffset)
  const totalCells = Math.ceil((monthStartOffset + daysInMonth) / 7) * 7

  return Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(startOfGrid)
    date.setUTCDate(startOfGrid.getUTCDate() + index)
    return date
  })
}

type CalendarPageEntry = {
  id: string
  title: string
  label: string | null
  releaseDate: string
  imageUrl: string | null
  watched: boolean
  provider: HomeMediaItem['provider']
  mediaType: HomeMediaItem['mediaType']
  sourceId: string
  target:
    | { type: 'title' }
    | { type: 'season'; seasonNumber: number }
    | { type: 'episode'; seasonNumber: number; episodeNumber: number }
}

const resolveExplicitWatchedState = (
  explicit: { watched?: boolean } | null | undefined,
  fallbackWatched: boolean,
) => (explicit ? Boolean(explicit.watched) : fallbackWatched)

const getCalendarEntryDedupeKey = (entry: CalendarPageEntry) => {
  if (entry.target.type === 'episode') {
    return `${entry.provider}:${entry.mediaType}:${entry.sourceId}:${entry.releaseDate}:episode:${entry.target.seasonNumber}:${entry.target.episodeNumber}`
  }

  if (entry.target.type === 'season') {
    return `${entry.provider}:${entry.mediaType}:${entry.sourceId}:${entry.releaseDate}:season:${entry.target.seasonNumber}`
  }

  return `${entry.provider}:${entry.mediaType}:${entry.sourceId}:${entry.releaseDate}:title`
}

const buildTrackedCalendarEntries = async (
  items: UserMediaRecord[],
  monthKey: string,
): Promise<CalendarPageEntry[]> => {
  const entries = new Map<string, CalendarPageEntry>()
  const { monthStart, monthEnd } = getMonthDateBounds(monthKey)
  const todayIso = new Date().toISOString().slice(0, 10)

  const addEntry = (entry: CalendarPageEntry) => {
    if (!entry.releaseDate.startsWith(monthKey)) {
      return
    }

    const dedupeKey =
      entry.target.type === 'episode'
        ? `${entry.provider}:${entry.mediaType}:${entry.sourceId}:${entry.releaseDate}:episode:${entry.target.seasonNumber}:${entry.target.episodeNumber}`
        : entry.target.type === 'season'
          ? `${entry.provider}:${entry.mediaType}:${entry.sourceId}:${entry.releaseDate}:season:${entry.target.seasonNumber}`
          : `${entry.provider}:${entry.mediaType}:${entry.sourceId}:${entry.releaseDate}:title`

    entries.set(dedupeKey, entry)
  }

  const addStoredTvEntries = (item: UserMediaRecord) => {
    if (item.releaseDate) {
      addEntry({
        id: `${item.id}_title_${item.releaseDate}`,
        title: item.title,
        label: null,
        releaseDate: item.releaseDate,
        imageUrl: item.imageUrl,
        watched: Boolean(item.consumed),
        provider: item.provider,
        mediaType: item.mediaType,
        sourceId: item.sourceId,
        target: { type: 'title' },
      })
    }

    Object.values(item.seasons ?? {}).forEach((season) => {
      if (season.seasonNumber === 0 || !season.airDate) {
        return
      }

      addEntry({
        id: `${item.id}_stored_season_${season.seasonNumber}_${season.airDate}`,
        title: item.title,
        label: `S${String(season.seasonNumber).padStart(2, '0')}`,
        releaseDate: season.airDate,
        imageUrl: item.imageUrl,
        watched: Boolean(season.watched),
        provider: item.provider,
        mediaType: item.mediaType,
        sourceId: item.sourceId,
        target: { type: 'season', seasonNumber: season.seasonNumber },
      })

      Object.values(season.episodes ?? {}).forEach((episode) => {
        if (!episode.airDate) {
          return
        }
        const isReleased = episode.airDate <= todayIso

        addEntry({
          id: `${item.id}_stored_episode_${season.seasonNumber}_${episode.episodeNumber}_${episode.airDate}`,
          title: item.title,
          label: `S${String(season.seasonNumber).padStart(2, '0')}E${String(episode.episodeNumber).padStart(2, '0')}`,
          releaseDate: episode.airDate,
          imageUrl: item.imageUrl,
          watched: isReleased ? Boolean(episode.watched) : false,
          provider: item.provider,
          mediaType: item.mediaType,
          sourceId: item.sourceId,
          target: {
            type: 'episode',
            seasonNumber: season.seasonNumber,
            episodeNumber: episode.episodeNumber,
          },
        })
      })
    })
  }

  items
    .filter((item) => item.mediaType === 'movie' || item.mediaType === 'game')
    .forEach((item) => {
      if (!item.releaseDate) {
        return
      }

      addEntry({
        id: `${item.id}_title_${item.releaseDate}`,
        title: item.title,
        label: null,
        releaseDate: item.releaseDate,
        imageUrl: item.imageUrl,
        watched: Boolean(item.consumed),
        provider: item.provider,
        mediaType: item.mediaType,
        sourceId: item.sourceId,
        target: { type: 'title' },
      })
    })

  const trackedTvItems = items.filter((item) => item.mediaType === 'tv')

  await Promise.all(
    trackedTvItems.map(async (item) => {
      addStoredTvEntries(item)

      try {
        const media = await queryClient.fetchQuery({
          queryKey: ['media-shell', item.provider, item.mediaType, item.sourceId, getDiscoveryLanguageKey()],
          queryFn: () => fetchMediaShellDetails(item.provider, item.mediaType, item.sourceId),
          staleTime: 1000 * 60 * 15,
          gcTime: 1000 * 60 * 45,
        })

        const seasonSummaries = media.seasons.filter(
          (season) => !season.isSpecial || Boolean(season.airDate),
        )
        const relevantSeasonSummaries = seasonSummaries.filter((season, index) => {
          if (season.seasonNumber === 0) {
            return false
          }

          const seasonAirDate = season.airDate
          const nextSeasonAirDate = seasonSummaries[index + 1]?.airDate ?? null

          if (seasonAirDate && seasonAirDate > monthEnd) {
            return false
          }

          if (nextSeasonAirDate && nextSeasonAirDate < monthStart) {
            return false
          }

          return true
        })

        relevantSeasonSummaries.forEach((season) => {
          if (!season.airDate || season.seasonNumber === 0) {
            return
          }

          addEntry({
            id: `${item.id}_season_${season.seasonNumber}_${season.airDate}`,
            title: media.title,
            label: `S${String(season.seasonNumber).padStart(2, '0')}`,
            releaseDate: season.airDate,
            imageUrl: media.imageUrl,
            watched: resolveExplicitWatchedState(
              item.seasons?.[season.seasonNumber],
              Boolean(item.consumed),
            ),
            provider: media.provider,
            mediaType: media.mediaType,
            sourceId: media.sourceId,
            target: { type: 'season', seasonNumber: season.seasonNumber },
          })
        })

        const seasonDetails = await Promise.all(
          relevantSeasonSummaries.map((season) =>
            queryClient
              .fetchQuery({
                queryKey: ['season', media.provider, media.mediaType, media.sourceId, season.seasonNumber, getDiscoveryLanguageKey()],
                queryFn: () =>
                  fetchSeasonDetails(
                    media.provider,
                    media.mediaType,
                    media.sourceId,
                    season.seasonNumber,
                  ),
                staleTime: 1000 * 60 * 15,
                gcTime: 1000 * 60 * 45,
              })
              .catch(() => null),
          ),
        )

        const collapsedSeasonKeys = new Set<string>()

        seasonDetails.forEach((season) => {
          if (!season) {
            return
          }

          const datedEpisodes = season.episodes.filter((episode) => Boolean(episode.airDate))
          const sameDayAsSeason =
            season.airDate &&
            datedEpisodes.length === season.episodeCount &&
            datedEpisodes.every((episode) => episode.airDate === season.airDate)

          if (sameDayAsSeason) {
            collapsedSeasonKeys.add(`${media.provider}:${media.mediaType}:${media.sourceId}:season:${season.seasonNumber}`)
          }

        season.episodes.forEach((episode) => {
          if (!episode.airDate) {
            return
          }

          const storedSeason = item.seasons?.[String(season.seasonNumber)]
          const storedEpisode = storedSeason?.episodes?.[String(episode.episodeNumber)]
          const isReleased = episode.airDate <= todayIso
          const label =
            season.seasonNumber === 0
              ? `E${String(episode.episodeNumber).padStart(2, '0')}`
              : `S${String(season.seasonNumber).padStart(2, '0')}E${String(episode.episodeNumber).padStart(2, '0')}`

            addEntry({
              id: `${item.id}_episode_${season.seasonNumber}_${episode.episodeNumber}_${episode.airDate}`,
              title: media.title,
              label,
              releaseDate: episode.airDate,
              imageUrl: media.imageUrl,
              watched: resolveExplicitWatchedState(
                storedEpisode,
                Boolean((storedSeason?.watched && isReleased) || (item.consumed && isReleased)),
              ),
              provider: media.provider,
              mediaType: media.mediaType,
              sourceId: media.sourceId,
              target: {
                type: 'episode',
                seasonNumber: season.seasonNumber,
                episodeNumber: episode.episodeNumber,
              },
            })
          })
        })

        if (collapsedSeasonKeys.size > 0) {
          for (const [key, value] of [...entries.entries()]) {
            if (
              value.target.type === 'episode' &&
              collapsedSeasonKeys.has(
                `${value.provider}:${value.mediaType}:${value.sourceId}:season:${value.target.seasonNumber}`,
              )
            ) {
              entries.delete(key)
            }
          }
        }
      } catch {
        // keep the calendar usable even if one tracked title fails
      }
    }),
  )

  const allEntries = [...entries.values()]
  const episodeDates = new Set(
    allEntries
      .filter((entry) => entry.target.type === 'episode')
      .map(
        (entry) =>
          `${entry.provider}:${entry.mediaType}:${entry.sourceId}:${entry.releaseDate}:season:${entry.target.type === 'episode' ? entry.target.seasonNumber : 0}`,
      ),
  )
  const datedTvReleases = new Set(
    allEntries
      .filter((entry) => entry.mediaType === 'tv' && entry.target.type !== 'title')
      .map((entry) => `${entry.provider}:${entry.mediaType}:${entry.sourceId}:${entry.releaseDate}`),
  )

  return allEntries
    .filter((entry) => {
      if (entry.target.type === 'season') {
        return !episodeDates.has(
          `${entry.provider}:${entry.mediaType}:${entry.sourceId}:${entry.releaseDate}:season:${entry.target.seasonNumber}`,
        )
      }

      if (entry.mediaType === 'tv' && entry.target.type === 'title') {
        return !datedTvReleases.has(`${entry.provider}:${entry.mediaType}:${entry.sourceId}:${entry.releaseDate}`)
      }

      return true
    })
    .sort((left, right) => left.releaseDate.localeCompare(right.releaseDate) || left.title.localeCompare(right.title))
}

const buildStoredCalendarEntries = (items: UserMediaRecord[], monthKey: string): CalendarPageEntry[] => {
  const entries: CalendarPageEntry[] = []

  items.forEach((item) => {
    if ((item.mediaType === 'movie' || item.mediaType === 'game') && item.releaseDate?.startsWith(monthKey)) {
      entries.push({
        id: `${item.id}_stored_title_${item.releaseDate}`,
        title: item.title,
        label: null,
        releaseDate: item.releaseDate,
        imageUrl: item.imageUrl,
        watched: Boolean(item.consumed),
        provider: item.provider,
        mediaType: item.mediaType,
        sourceId: item.sourceId,
        target: { type: 'title' },
      })
    }

    if (item.mediaType !== 'tv') {
      return
    }

    Object.values(item.seasons ?? {})
      .filter((season) => season.seasonNumber > 0)
      .forEach((season) => {
        if (season.airDate?.startsWith(monthKey)) {
          const isSeasonReleased = season.airDate <= new Date().toISOString().slice(0, 10)
          entries.push({
            id: `${item.id}_stored_season_${season.seasonNumber}_${season.airDate}`,
            title: item.title,
            label: `S${String(season.seasonNumber).padStart(2, '0')}`,
            releaseDate: season.airDate,
            imageUrl: item.imageUrl,
            watched: isSeasonReleased ? Boolean(season.watched) : false,
            provider: item.provider,
            mediaType: item.mediaType,
            sourceId: item.sourceId,
            target: { type: 'season', seasonNumber: season.seasonNumber },
          })
        }

        Object.values(season.episodes ?? {}).forEach((episode) => {
          if (!episode.airDate?.startsWith(monthKey)) {
            return
          }
          const isEpisodeReleased = episode.airDate <= new Date().toISOString().slice(0, 10)

          entries.push({
            id: `${item.id}_stored_episode_${season.seasonNumber}_${episode.episodeNumber}_${episode.airDate}`,
            title: item.title,
            label: `S${String(season.seasonNumber).padStart(2, '0')}E${String(episode.episodeNumber).padStart(2, '0')}`,
            releaseDate: episode.airDate,
            imageUrl: item.imageUrl,
            watched: isEpisodeReleased ? Boolean(episode.watched) : false,
            provider: item.provider,
            mediaType: item.mediaType,
            sourceId: item.sourceId,
            target: {
              type: 'episode',
              seasonNumber: season.seasonNumber,
              episodeNumber: episode.episodeNumber,
            },
          })
        })
      })
  })

  return entries
}

const dedupeEntries = (entries: CalendarPageEntry[]) =>
  Object.values(
    entries.reduce<Record<string, CalendarPageEntry>>((accumulator, entry) => {
      const dedupeKey = getCalendarEntryDedupeKey(entry)
      const existing = accumulator[dedupeKey]
      accumulator[dedupeKey] = existing
        ? {
            ...existing,
            ...entry,
            title: existing.title || entry.title,
            label: existing.label ?? entry.label,
            imageUrl: existing.imageUrl ?? entry.imageUrl,
            watched: existing.watched || entry.watched,
          }
        : entry
      return accumulator
    }, {}),
  )

const collapseSeasonReleaseEntries = (
  entries: CalendarPageEntry[],
  items: UserMediaRecord[],
) => {
  const seasonEpisodeCountMap = new Map<string, number>()

  items.forEach((item) => {
    if (item.mediaType !== 'tv') {
      return
    }

    Object.values(item.seasons ?? {}).forEach((season) => {
      if (season.seasonNumber === 0) {
        return
      }

      seasonEpisodeCountMap.set(
        `${item.provider}:${item.mediaType}:${item.sourceId}:season:${season.seasonNumber}`,
        season.episodeCount,
      )
    })
  })

  const sameDayEpisodeCounts = new Map<string, number>()
  entries.forEach((entry) => {
    if (entry.target.type !== 'episode') {
      return
    }

    const key = `${entry.provider}:${entry.mediaType}:${entry.sourceId}:${entry.releaseDate}:season:${entry.target.seasonNumber}`
    sameDayEpisodeCounts.set(key, (sameDayEpisodeCounts.get(key) ?? 0) + 1)
  })

  return entries.filter((entry) => {
    if (entry.target.type === 'episode') {
      const sameDayKey = `${entry.provider}:${entry.mediaType}:${entry.sourceId}:${entry.releaseDate}:season:${entry.target.seasonNumber}`
      const seasonKey = `${entry.provider}:${entry.mediaType}:${entry.sourceId}:season:${entry.target.seasonNumber}`
      const expectedEpisodeCount = seasonEpisodeCountMap.get(seasonKey) ?? Number.POSITIVE_INFINITY
      const sameDayCount = sameDayEpisodeCounts.get(sameDayKey) ?? 0

      return sameDayCount < expectedEpisodeCount
    }

    if (entry.target.type === 'season') {
      const sameDayKey = `${entry.provider}:${entry.mediaType}:${entry.sourceId}:${entry.releaseDate}:season:${entry.target.seasonNumber}`
      const seasonKey = `${entry.provider}:${entry.mediaType}:${entry.sourceId}:season:${entry.target.seasonNumber}`
      const expectedEpisodeCount = seasonEpisodeCountMap.get(seasonKey) ?? Number.POSITIVE_INFINITY
      const sameDayCount = sameDayEpisodeCounts.get(sameDayKey) ?? 0

      if (sameDayCount === 0) {
        return true
      }

      return sameDayCount >= expectedEpisodeCount
    }

    return true
  })
}

const CalendarGridSkeleton = ({
  currentMonth,
  weekdays,
}: {
  currentMonth: Date
  weekdays: string[]
}) => {
  const days = getMonthGridDays(currentMonth)

  return (
    <CalendarGrid>
      {weekdays.map((weekday) => (
        <WeekdayCell key={weekday}>
          <Typography sx={{ fontWeight: 700 }}>{weekday}</Typography>
        </WeekdayCell>
      ))}

      {days.map((date) => (
        <DayCell
          key={date.toISOString()}
          muted={date.getUTCMonth() !== currentMonth.getUTCMonth()}
        >
          <Typography sx={{ fontWeight: 700 }}>{date.getUTCDate()}</Typography>
          <EntriesList sx={{ mt: 1 }}>
            {Array.from({ length: 2 }).map((_, index) => (
              <Box
                key={index}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '38px minmax(0, 1fr)',
                  gap: 1,
                  alignItems: 'start',
                  p: '7px',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.06)',
                  background: 'rgba(255,255,255,0.03)',
                }}
              >
                <Skeleton variant="rounded" width={38} height={52} sx={{ borderRadius: '9px' }} />
                <Box sx={{ minWidth: 0 }}>
                  <Skeleton variant="text" width="82%" height={18} />
                  <Skeleton variant="text" width="38%" height={14} />
                </Box>
              </Box>
            ))}
          </EntriesList>
        </DayCell>
      ))}
    </CalendarGrid>
  )
}

export const CalendarPage = () => {
  const { i18n } = useTranslation()
  const discoveryLanguage = useDiscoveryLanguage()
  const navigate = useNavigate()
  const { guardNavigation, dialog: sensitiveContentDialog } = useSensitiveContentGate()
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date()
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
  })
  const libraryQuery = useUserLibraryQuery(user?.uid ?? null)
  const monthKey = currentMonth.toISOString().slice(0, 7)
  const trackedItems = useMemo(
    () =>
      (libraryQuery.data ?? []).filter(
        (item) => !item.abandoned && (item.isFavourite || item.isWishlisted),
      ),
    [libraryQuery.data],
  )
  const trackedCalendarQuery = useQuery({
    queryKey: [
      'calendar',
      monthKey,
      discoveryLanguage,
      trackedItems
        .map((item) => `${item.id}:${item.abandoned ? 'abandoned' : 'active'}`)
        .sort()
        .join('|'),
    ],
    queryFn: () => buildTrackedCalendarEntries(trackedItems, monthKey),
    enabled: trackedItems.length > 0,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 2,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
  const storedCalendarEntries = useMemo(
    () => buildStoredCalendarEntries(trackedItems, monthKey),
    [monthKey, trackedItems],
  )
  const weekdays = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(i18n.resolvedLanguage || i18n.language || 'en', {
      weekday: 'short',
      timeZone: 'UTC',
    })

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(Date.UTC(2026, 0, 5 + index))
      const label = formatter.format(date)
      return label.charAt(0).toUpperCase() + label.slice(1)
    })
  }, [i18n.language, i18n.resolvedLanguage])

  const prefetchCalendarEntry = (entry: CalendarPageEntry) => {
    if (entry.target.type === 'episode') {
      void preloadEpisodePageModule()
      void prefetchMediaDetailsQuery(entry.provider, entry.mediaType, entry.sourceId)
      void prefetchSeasonDetailsQuery(
        entry.provider,
        entry.mediaType,
        entry.sourceId,
        entry.target.seasonNumber,
      )
      void prefetchMediaEnhancementsQuery(entry.provider, entry.mediaType, entry.sourceId)
      return
    }

    if (entry.target.type === 'season') {
      void preloadSeasonPageModule()
      void prefetchMediaDetailsQuery(entry.provider, entry.mediaType, entry.sourceId)
      void prefetchSeasonDetailsQuery(
        entry.provider,
        entry.mediaType,
        entry.sourceId,
        entry.target.seasonNumber,
      )
      void prefetchMediaEnhancementsQuery(entry.provider, entry.mediaType, entry.sourceId)
      return
    }

    void preloadDetailsPageModule()
    void prefetchMediaDetailsQuery(entry.provider, entry.mediaType, entry.sourceId)
    void prefetchMediaEnhancementsQuery(entry.provider, entry.mediaType, entry.sourceId)
  }

  useEffect(() => {
    const entries = trackedCalendarQuery.data
    if (!entries?.length) {
      return
    }

    void preloadDetailsPageModule()
    entries.slice(0, 16).forEach((entry) => {
      if (entry.target.type === 'episode') {
        void preloadEpisodePageModule()
        void prefetchMediaDetailsQuery(entry.provider, entry.mediaType, entry.sourceId)
        void prefetchSeasonDetailsQuery(
          entry.provider,
          entry.mediaType,
          entry.sourceId,
          entry.target.seasonNumber,
        )
        void prefetchMediaEnhancementsQuery(entry.provider, entry.mediaType, entry.sourceId)
        return
      }

      if (entry.target.type === 'season') {
        void preloadSeasonPageModule()
        void prefetchMediaDetailsQuery(entry.provider, entry.mediaType, entry.sourceId)
        void prefetchSeasonDetailsQuery(
          entry.provider,
          entry.mediaType,
          entry.sourceId,
          entry.target.seasonNumber,
        )
        void prefetchMediaEnhancementsQuery(entry.provider, entry.mediaType, entry.sourceId)
        return
      }

      void prefetchMediaDetailsQuery(entry.provider, entry.mediaType, entry.sourceId)
      void prefetchMediaEnhancementsQuery(entry.provider, entry.mediaType, entry.sourceId)
    })
  }, [trackedCalendarQuery.data])

  const entriesByDate = useMemo(() => {
    const grouped = new Map<string, CalendarPageEntry[]>()
    const activeTrackedKeys = new Set(
      trackedItems.map((item) => `${item.provider}:${item.mediaType}:${item.sourceId}`),
    )
    const normalizedEntries = collapseSeasonReleaseEntries(
      dedupeEntries([...storedCalendarEntries, ...(trackedCalendarQuery.data ?? [])]).filter((entry) =>
        activeTrackedKeys.has(`${entry.provider}:${entry.mediaType}:${entry.sourceId}`),
      ),
      trackedItems,
    )

    normalizedEntries.forEach((entry) => {
      const bucket = grouped.get(entry.releaseDate)
      if (bucket) {
        bucket.push(entry)
        return
      }

      grouped.set(entry.releaseDate, [entry])
    })

    grouped.forEach((entries, date) => {
      grouped.set(
        date,
        entries.sort((left, right) => {
          const leftPriority =
            left.target.type === 'episode' ? 0 : left.target.type === 'season' ? 1 : 2
          const rightPriority =
            right.target.type === 'episode' ? 0 : right.target.type === 'season' ? 1 : 2

          if (leftPriority !== rightPriority) {
            return leftPriority - rightPriority
          }

          return left.title.localeCompare(right.title)
        }),
      )
    })

    return grouped
  }, [storedCalendarEntries, trackedCalendarQuery.data, trackedItems])

  if (!isAuthResolved) {
    return <CircularProgress color="primary" />
  }

  if (!user) {
    return <Navigate to="/auth" />
  }

  const days = getMonthGridDays(currentMonth).map((date) => {
    const key = date.toISOString().slice(0, 10)
    const entries = entriesByDate.get(key) ?? []

    return { date, key, entries }
  })
  const todayKey = new Date().toISOString().slice(0, 10)
  const shouldShowSkeleton = (libraryQuery.isLoading && !libraryQuery.data)

  return (
    <PageRoot>
      <Content>
        <HeaderCard>
          <MonthRow>
            <MonthButton
              onClick={() => {
                setCurrentMonth(
                  (value) =>
                    new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth() - 1, 1)),
                )
              }}
            >
              <ChevronLeftRoundedIcon />
            </MonthButton>

            <MonthTitle>
              {currentMonth.toLocaleDateString(i18n.resolvedLanguage || i18n.language || 'en', {
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              })}
            </MonthTitle>

            <MonthButton
              onClick={() => {
                setCurrentMonth(
                  (value) =>
                    new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth() + 1, 1)),
                )
              }}
            >
              <ChevronRightRoundedIcon />
            </MonthButton>
          </MonthRow>
        </HeaderCard>

        {shouldShowSkeleton ? (
          <CalendarGridSkeleton currentMonth={currentMonth} weekdays={weekdays} />
        ) : (
        <CalendarGrid>
          {weekdays.map((weekday) => (
            <WeekdayCell key={weekday}>
              <Typography sx={{ fontWeight: 700 }}>{weekday}</Typography>
            </WeekdayCell>
          ))}

          {days.map((day) => (
            <DayCell
              key={day.key}
              muted={day.date.getUTCMonth() !== currentMonth.getUTCMonth()}
              today={day.key === todayKey}
            >
              <Typography sx={{ fontWeight: 700 }}>
                {day.date.getUTCDate()}
              </Typography>

              <EntriesList sx={{ mt: 1 }}>
                {day.entries.map((entry) => (
                  <EntryButton
                    className="calendar-entry"
                    key={entry.id}
                    onMouseEnter={() => {
                      prefetchCalendarEntry(entry)
                    }}
                    onFocus={() => {
                      prefetchCalendarEntry(entry)
                    }}
                    onMouseDown={() => {
                      prefetchCalendarEntry(entry)
                    }}
                    onClick={() => {
                      const proceed = () => {
                        if (entry.target.type === 'episode') {
                          void navigate({
                            to: '/title/$provider/$mediaType/$sourceId/season/$seasonNumber/episode/$episodeNumber',
                            params: {
                              provider: entry.provider,
                              mediaType: entry.mediaType,
                              sourceId: entry.sourceId,
                              seasonNumber: String(entry.target.seasonNumber),
                              episodeNumber: String(entry.target.episodeNumber),
                            },
                          })
                          return
                        }

                        if (entry.target.type === 'season') {
                          void navigate({
                            to: '/title/$provider/$mediaType/$sourceId/season/$seasonNumber',
                            params: {
                              provider: entry.provider,
                              mediaType: entry.mediaType,
                              sourceId: entry.sourceId,
                              seasonNumber: String(entry.target.seasonNumber),
                            },
                          })
                          return
                        }

                        void navigate({
                          to: '/title/$provider/$mediaType/$sourceId',
                          params: {
                            provider: entry.provider,
                            mediaType: entry.mediaType,
                            sourceId: entry.sourceId,
                          },
                        })
                      }

                      void guardNavigation(entry.provider, entry.mediaType, entry.sourceId, proceed)
                    }}
                  >
                    {entry.watched ? (
                      <WatchedBadge>
                        <CheckCircleRoundedIcon sx={{ fontSize: '1rem' }} />
                      </WatchedBadge>
                    ) : null}

                    <EntryMutedContent watched={entry.watched}>
                      {entry.imageUrl ? (
                        <EntryImage
                          src={getSizedMediaImageUrl(entry.imageUrl, 'w92') ?? entry.imageUrl}
                          alt={entry.title}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <EntryFallback aria-hidden="true" />
                      )}

                      <EntryBody>
                        <Typography
                          sx={{
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            lineHeight: 1.2,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {entry.title}
                        </Typography>
                        <EntryMeta>
                          {entry.label ? (
                            <Typography sx={{ fontSize: '0.64rem', lineHeight: 1.1, color: 'rgba(232,236,243,0.62)' }}>
                              {entry.label}
                            </Typography>
                          ) : null}
                        </EntryMeta>
                      </EntryBody>
                    </EntryMutedContent>
                  </EntryButton>
                ))}
              </EntriesList>
            </DayCell>
          ))}
        </CalendarGrid>
        )}
      </Content>
      {sensitiveContentDialog}
    </PageRoot>
  )
}
