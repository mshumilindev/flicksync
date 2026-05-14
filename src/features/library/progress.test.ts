import { describe, expect, it, vi } from 'vitest'

import {
  deriveSeriesStateFromSeasons,
  isReleasedByDate,
  markSeasonProgressWatched,
  resetSeasonProgress,
  syncSeasonCompletionFromEpisodes,
} from '@/features/library/progress'
import type { UserSeasonProgress } from '@/features/library/types'

const season = (overrides: Partial<UserSeasonProgress> = {}): UserSeasonProgress => ({
  seasonNumber: 1,
  name: 'Season 1',
  watched: false,
  watchCount: 0,
  userRating: null,
  episodeCount: 2,
  runtimeMinutes: null,
  airDate: '2026-01-01',
  episodes: {
    '1': {
      episodeNumber: 1,
      name: 'Episode 1',
      watched: false,
      watchCount: 0,
      userRating: null,
      runtimeMinutes: 42,
      airDate: '2026-01-01',
    },
    '2': {
      episodeNumber: 2,
      name: 'Episode 2',
      watched: false,
      watchCount: 0,
      userRating: null,
      runtimeMinutes: 44,
      airDate: '2026-02-01',
    },
  },
  ...overrides,
})

describe('library progress rules', () => {
  it('treats missing dates and past dates as released', () => {
    expect(isReleasedByDate(null, '2026-05-14')).toBe(true)
    expect(isReleasedByDate('2026-05-14', '2026-05-14')).toBe(true)
    expect(isReleasedByDate('2026-05-15', '2026-05-14')).toBe(false)
  })

  it('marks only released episodes watched when a season is consumed', () => {
    vi.setSystemTime(new Date('2026-01-15T12:00:00Z'))

    const nextSeason = markSeasonProgressWatched(season())

    expect(nextSeason.watched).toBe(true)
    expect(nextSeason.watchCount).toBe(1)
    expect(nextSeason.episodes['1'].watched).toBe(true)
    expect(nextSeason.episodes['1'].watchCount).toBe(1)
    expect(nextSeason.episodes['2'].watched).toBe(false)
    expect(nextSeason.episodes['2'].watchCount).toBe(0)
  })

  it('resets watched state without losing episode metadata', () => {
    const nextSeason = resetSeasonProgress(
      season({
        watched: true,
        watchCount: 2,
        episodes: {
          '1': {
            episodeNumber: 1,
            name: 'Episode 1',
            watched: true,
            watchCount: 2,
            userRating: 8,
            runtimeMinutes: 42,
            airDate: '2026-01-01',
          },
        },
      }),
    )

    expect(nextSeason.watched).toBe(false)
    expect(nextSeason.watchCount).toBe(0)
    expect(nextSeason.episodes['1']).toMatchObject({
      name: 'Episode 1',
      watched: false,
      watchCount: 0,
      userRating: 8,
      runtimeMinutes: 42,
    })
  })

  it('syncs a season from released episode completion', () => {
    vi.setSystemTime(new Date('2026-02-15T12:00:00Z'))
    const baseSeason = season()

    const nextSeason = syncSeasonCompletionFromEpisodes(
      season({
        episodes: {
          '1': { ...baseSeason.episodes['1'], watched: true, watchCount: 1 },
          '2': { ...baseSeason.episodes['2'], watched: true, watchCount: 1 },
        },
      }),
    )

    expect(nextSeason.watched).toBe(true)
    expect(nextSeason.watchCount).toBe(1)
  })

  it('derives series completion from relevant released seasons only', () => {
    vi.setSystemTime(new Date('2026-03-01T12:00:00Z'))

    expect(
      deriveSeriesStateFromSeasons({
        '0': season({ seasonNumber: 0, watched: false }),
        '1': season({ watched: true, watchCount: 2 }),
        '2': season({
          seasonNumber: 2,
          airDate: '2027-01-01',
          watched: false,
          episodes: {
            '1': { ...season().episodes['1'], airDate: '2027-01-01' },
          },
        }),
      }),
    ).toEqual({
      consumed: true,
      consumeCount: 2,
    })
  })
})
