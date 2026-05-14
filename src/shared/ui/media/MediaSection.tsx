import { Skeleton } from '@mui/material'
import { useTranslation } from 'react-i18next'

import type { HomeMediaItem, MediaDetails } from '@/features/discover/types'
import type { UserMediaRecord } from '@/features/library/types'
import { useLibraryActionStore } from '@/lib/store/libraryActionStore'
import { MediaCard } from '@/shared/ui/media/MediaCard'
import { PosterCard, SkeletonPoster } from '@/shared/ui/media/MediaCard.styles'
import {
  PosterGrid,
  SectionCard,
  SectionHeader,
  SectionSkeletonCard,
  SectionTitle,
  SkeletonTitle,
} from '@/shared/ui/media/MediaSection.styles'
import { PendingMediaBadge } from '@/shared/ui/media/PendingMediaBadge'
import { getPendingMediaBadgeLabel } from '@/shared/ui/media/pendingMediaBadgeLabel'

type MediaSectionProps = {
  title: string
  items: HomeMediaItem[]
  showPendingBadges?: boolean
  libraryActions?: {
    recordsById: Map<string, UserMediaRecord>
    onToggleFavourite: (media: MediaDetails) => void
    onToggleWishlist: (media: MediaDetails) => void
    onToggleConsumed?: (media: MediaDetails) => void
    onToggleAbandoned?: (media: MediaDetails) => void
  }
}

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

export const MediaSection = ({
  title,
  items,
  showPendingBadges = false,
  libraryActions,
}: MediaSectionProps) => {
  const { t } = useTranslation()
  const isActionPending = useLibraryActionStore((state) => state.isPending)

  return (
    <SectionCard>
      <SectionHeader>
        <SectionTitle>{title}</SectionTitle>
      </SectionHeader>

      <PosterGrid>
        {items.map((item) => {
          const record = libraryActions?.recordsById.get(`${item.provider}_${item.mediaType}_${item.sourceId}`)
          const pendingLabel = showPendingBadges ? getPendingMediaBadgeLabel(item, t) : null
          return (
            <MediaCard
              key={item.id}
              item={item}
              visualOverlay={pendingLabel ? <PendingMediaBadge label={pendingLabel} /> : null}
              quickActions={
                libraryActions
                  ? {
                      isFavourite: record?.isFavourite ?? false,
                      isWishlisted: record?.isWishlisted ?? false,
                      isConsumed: record?.consumed ?? false,
                      isAbandoned: record?.abandoned ?? false,
                      isFavouritePending: isActionPending(`${item.provider}_${item.mediaType}_${item.sourceId}`, 'favourite'),
                      isWishlistPending: isActionPending(`${item.provider}_${item.mediaType}_${item.sourceId}`, 'wishlist'),
                      isConsumedPending: isActionPending(`${item.provider}_${item.mediaType}_${item.sourceId}`, 'consumed'),
                      isAbandonedPending: isActionPending(`${item.provider}_${item.mediaType}_${item.sourceId}`, 'abandoned'),
                      onToggleFavourite: item.released
                        ? () => {
                            libraryActions.onToggleFavourite(toMediaDetails(item))
                          }
                        : undefined,
                      onToggleWishlist: !item.released
                        ? () => {
                            libraryActions.onToggleWishlist(toMediaDetails(item))
                          }
                        : undefined,
                      onToggleConsumed:
                        item.released && record?.isFavourite && libraryActions.onToggleConsumed
                          ? () => {
                              libraryActions.onToggleConsumed?.(toMediaDetails(item))
                            }
                          : undefined,
                      onToggleAbandoned:
                        item.released &&
                        item.mediaType === 'tv' &&
                        record?.isFavourite &&
                        libraryActions.onToggleAbandoned
                          ? () => {
                              libraryActions.onToggleAbandoned?.(toMediaDetails(item))
                            }
                          : undefined,
                    }
                  : undefined
              }
            />
          )
        })}
      </PosterGrid>
    </SectionCard>
  )
}

type MediaSectionSkeletonProps = {
  count?: number
}

export const MediaSectionSkeleton = ({
  count = 6,
}: MediaSectionSkeletonProps) => {
  const { t } = useTranslation()

  return (
    <SectionSkeletonCard aria-label={t('home.loadingSection')}>
      <SectionHeader>
        <SkeletonTitle variant="rounded" width={180} height={28} />
      </SectionHeader>

      <PosterGrid>
        {Array.from({ length: count }).map((_, index) => (
          <PosterCard key={index} className="media-card">
            <SkeletonPoster variant="rounded" width="100%" sx={{ aspectRatio: '2 / 3' }} />
            <Skeleton variant="rounded" width={68} height={20} sx={{ borderRadius: '999px' }} />
            <Skeleton variant="text" width="82%" height={24} />
            <Skeleton variant="text" width="100%" height={18} />
            <Skeleton variant="text" width="86%" height={18} />
            <Skeleton variant="text" width="42%" height={18} />
            <Skeleton variant="rounded" width="100%" height={30} sx={{ mt: 'auto', borderRadius: '999px' }} />
          </PosterCard>
        ))}
      </PosterGrid>
    </SectionSkeletonCard>
  )
}
