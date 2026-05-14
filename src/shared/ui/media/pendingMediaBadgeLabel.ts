import type { TFunction } from 'i18next'

import type { HomeMediaItem } from '@/features/discover/types'

export const getPendingMediaBadgeLabel = (item: HomeMediaItem, t: TFunction) => {
  if (!item.released || !item.progress) {
    return null
  }

  if (item.mediaType === 'tv') {
    const leftAired = item.progress.leftAired ?? 0
    return leftAired > 0 ? t('home.seriesEpisodesLeft', { count: leftAired }) : null
  }

  if (item.mediaType === 'movie') {
    return item.progress.complete ? null : t('home.movieNeedToWatch')
  }

  if (item.mediaType === 'game') {
    return item.progress.complete ? null : t('home.gameNeedToPlay')
  }

  return null
}
