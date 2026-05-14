import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import { useEffect, useRef, useState } from 'react'

import type { HomeMediaItem, MediaDetails } from '@/features/discover/types'
import type { UserMediaRecord } from '@/features/library/types'
import { useLibraryActionStore } from '@/lib/store/libraryActionStore'
import { MediaCard } from '@/shared/ui/media/MediaCard'
import {
  CarouselActions,
  CarouselButton,
  CarouselCard,
  CarouselHeader,
  CarouselItem,
  CarouselTrack,
  CarouselViewport,
} from '@/shared/ui/media/MediaCarousel.styles'
import { SectionTitle } from '@/shared/ui/media/MediaSection.styles'

type MediaCarouselProps = {
  title: string
  items: HomeMediaItem[]
  subtle?: boolean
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

export const MediaCarousel = ({ title, items, subtle = false, libraryActions }: MediaCarouselProps) => {
  const isActionPending = useLibraryActionStore((state) => state.isPending)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(items.length > 0)

  useEffect(() => {
    const node = viewportRef.current

    if (!node) {
      return
    }

    const syncButtons = () => {
      setCanScrollLeft(node.scrollLeft > 8)
      setCanScrollRight(node.scrollLeft + node.clientWidth < node.scrollWidth - 8)
    }

    syncButtons()
    node.addEventListener('scroll', syncButtons, { passive: true })
    window.addEventListener('resize', syncButtons)

    return () => {
      node.removeEventListener('scroll', syncButtons)
      window.removeEventListener('resize', syncButtons)
    }
  }, [items.length])

  const scrollByViewport = (direction: 'left' | 'right') => {
    const node = viewportRef.current

    if (!node) {
      return
    }

    node.scrollBy({
      left: (direction === 'right' ? 1 : -1) * Math.max(node.clientWidth * 0.82, 260),
      behavior: 'smooth',
    })
  }

  if (items.length === 0) {
    return null
  }

  return (
    <CarouselCard subtle={subtle}>
      <CarouselHeader>
        <SectionTitle>{title}</SectionTitle>
        <CarouselActions>
          <CarouselButton
            aria-label={`Scroll ${title} left`}
            disabled={!canScrollLeft}
            onClick={() => {
              scrollByViewport('left')
            }}
          >
            <ChevronLeftRoundedIcon />
          </CarouselButton>
          <CarouselButton
            aria-label={`Scroll ${title} right`}
            disabled={!canScrollRight}
            onClick={() => {
              scrollByViewport('right')
            }}
          >
            <ChevronRightRoundedIcon />
          </CarouselButton>
        </CarouselActions>
      </CarouselHeader>

      <CarouselViewport
        ref={viewportRef}
        onWheel={(event) => {
          event.preventDefault()
        }}
      >
        <CarouselTrack>
          {items.map((item) => {
            const record =
              libraryActions?.recordsById.get(`${item.provider}_${item.mediaType}_${item.sourceId}`)

            return (
              <CarouselItem key={item.id}>
                <MediaCard
                  item={item}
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
              </CarouselItem>
            )
          })}
        </CarouselTrack>
      </CarouselViewport>
    </CarouselCard>
  )
}
