import BookmarkRoundedIcon from '@mui/icons-material/BookmarkRounded'
import BlockRoundedIcon from '@mui/icons-material/BlockRounded'
import RssFeedRoundedIcon from '@mui/icons-material/RssFeedRounded'
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded'
import type { ReactNode } from 'react'
import { useRef } from 'react'
import { Box, CircularProgress } from '@mui/material'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import type { HomeMediaItem } from '@/features/discover/types'
import {
  prefetchMediaDetailsQuery,
  prefetchMediaEnhancementsQuery,
  preloadDetailsPageModule,
} from '@/features/discover/queries'
import {
  DescriptionActions,
  DescriptionSeeAllButton,
  MetaChip,
  PosterBody,
  PosterBottom,
  PosterCard,
  PosterDescription,
  PosterEyebrow,
  PosterFallback,
  PosterGlow,
  PosterImage,
  PosterImageSkeleton,
  PosterLink,
  PosterMeta,
  PosterPlatforms,
  PosterQuickActionButton,
  PosterQuickActions,
  PosterRoot,
  PosterTop,
  PosterTitle,
  PosterVisual,
  PosterVisualOverlay,
} from '@/shared/ui/media/MediaCard.styles'
import { MediaTypeBadge } from '@/shared/ui/media/MediaTypeBadge'
import { InfoDrawer } from '@/shared/ui/overlays/InfoDrawer'
import { GamePlatformBadges } from '@/shared/ui/platforms/GamePlatformBadges'
import { RatingsRow } from '@/shared/ui/ratings/RatingsRow'
import { Tooltip } from '@/shared/ui/Tooltip'
import { getSizedMediaImageUrl } from '@/shared/ui/images/mediaImage'

type MediaCardProps = {
  item: HomeMediaItem
  onClick?: () => void
  footer?: ReactNode
  visualOverlay?: ReactNode
  ariaLabel?: string
  eyebrow?: string | null
  hideTitle?: boolean
  muted?: boolean
  hideProgress?: boolean
  quickActions?: {
    isFavourite: boolean
    isWishlisted: boolean
    isConsumed?: boolean
    isAbandoned?: boolean
    isFavouritePending?: boolean
    isWishlistPending?: boolean
    isConsumedPending?: boolean
    isAbandonedPending?: boolean
    onToggleFavourite?: () => void
    onToggleWishlist?: () => void
    onToggleConsumed?: () => void
    onToggleAbandoned?: () => void
  }
}

const formatRating = (value: number) => value.toFixed(1)
const PendingIcon = () => (
  <Box sx={{ display: 'grid', placeItems: 'center', width: 18, height: 18 }}>
    <CircularProgress size={14} thickness={5} sx={{ color: 'currentColor' }} />
  </Box>
)

export const MediaCard = ({
  item,
  onClick,
  footer,
  visualOverlay,
  ariaLabel,
  eyebrow,
  hideTitle = false,
  muted = !item.released,
  quickActions,
}: MediaCardProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false)
  const [loadedImageUrl, setLoadedImageUrl] = useState<string | null>(item.imageUrl === null ? '__fallback__' : null)
  const hasPrefetchedRef = useRef(false)
  const trimmedDescription = item.description.trim()
  const shouldShowSeeAll = trimmedDescription.length > 120
  const cardImageUrl = getSizedMediaImageUrl(item.imageUrl, 'w185')
  const isImageReady = cardImageUrl === null || loadedImageUrl === cardImageUrl
  const ctaLabel =
    item.mediaType === 'tv'
      ? t('drawer.showSeries')
      : item.mediaType === 'movie'
        ? t('drawer.showMovie')
        : t('drawer.showGame')
  const consumedLabel =
    item.mediaType === 'game'
      ? quickActions?.isConsumed
        ? t('details.actions.markUnplayed')
        : t('details.actions.markPlayed')
      : quickActions?.isConsumed
        ? t('details.actions.markUnwatched')
        : t('details.actions.markWatched')
  const abandonedLabel = quickActions?.isAbandoned
    ? t('details.actions.restoreSeries')
    : t('details.actions.abandonSeries')
  const openDetails = () => {
    if (onClick) {
      onClick()
      return
    }

    void navigate({
      to: '/title/$provider/$mediaType/$sourceId',
      params: {
        provider: item.provider,
        mediaType: item.mediaType,
        sourceId: item.sourceId,
      },
    })
  }
  const prefetchDetails = () => {
    if (hasPrefetchedRef.current) {
      return
    }

    hasPrefetchedRef.current = true
    void preloadDetailsPageModule()
    void prefetchMediaDetailsQuery(item.provider, item.mediaType, item.sourceId)
    void prefetchMediaEnhancementsQuery(item.provider, item.mediaType, item.sourceId)
  }

  return (
    <>
      <PosterRoot>
        <PosterLink
          role="button"
          tabIndex={0}
          onMouseEnter={prefetchDetails}
          onFocus={prefetchDetails}
          onTouchStart={prefetchDetails}
          onMouseDown={prefetchDetails}
          onClick={openDetails}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' && event.key !== ' ') {
              return
            }

            event.preventDefault()
            openDetails()
          }}
          aria-label={ariaLabel ?? t('home.openTitle', { title: item.title })}
        >
          <PosterCard className="media-card" data-muted={muted ? 'true' : 'false'}>
            <PosterVisual>
              <PosterGlow className="media-card__glow" />
              {!isImageReady ? <PosterImageSkeleton variant="rounded" width="100%" height="100%" /> : null}
              {cardImageUrl ? (
                <PosterImage
                  className="media-card__image"
                  src={cardImageUrl}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  onLoad={() => {
                    setLoadedImageUrl(cardImageUrl)
                  }}
                  onError={() => {
                    setLoadedImageUrl(cardImageUrl)
                  }}
                  sx={{
                    opacity: isImageReady ? 1 : 0,
                  }}
                />
              ) : (
                <PosterFallback className="media-card__image" aria-hidden="true" />
              )}
              {visualOverlay ? <PosterVisualOverlay>{visualOverlay}</PosterVisualOverlay> : null}
            </PosterVisual>

            <PosterBody>
              <PosterTop>
                <MediaTypeBadge mediaType={item.mediaType} />
                {eyebrow ? <PosterEyebrow>{eyebrow}</PosterEyebrow> : null}
                {!hideTitle ? <PosterTitle className="media-card__title">{item.title}</PosterTitle> : null}
                {trimmedDescription ? (
                  <>
                    <PosterDescription>{trimmedDescription}</PosterDescription>
                    {shouldShowSeeAll ? (
                      <DescriptionActions>
                        <DescriptionSeeAllButton
                          data-debug-see-all="true"
                          data-debug-see-all-label={item.title}
                          role="button"
                          tabIndex={0}
                          onClick={(event) => {
                            event.preventDefault()
                            event.stopPropagation()
                            setIsDescriptionOpen(true)
                          }}
                          onKeyDown={(event) => {
                            if (event.key !== 'Enter' && event.key !== ' ') {
                              return
                            }

                            event.preventDefault()
                            event.stopPropagation()
                            setIsDescriptionOpen(true)
                          }}
                        >
                          {t('search.seeAll')}
                        </DescriptionSeeAllButton>
                      </DescriptionActions>
                    ) : null}
                  </>
                ) : null}
              </PosterTop>

              <PosterBottom>
                <PosterMeta className="media-card__meta">
                  {item.metaLabel || item.year ? (
                    <MetaChip
                      label={item.metaLabel ?? t('home.meta.yearValue', { value: item.year })}
                      size="small"
                    />
                  ) : null}

                  {item.rating ? (
                    <RatingsRow
                      primaryRating={Number(formatRating(item.rating))}
                      primaryScale={item.ratingScale}
                      primarySource={item.ratingSource}
                      secondaryRatings={item.secondaryRatings}
                      size="small"
                    />
                  ) : null}
                </PosterMeta>

                {item.mediaType === 'game' && item.platforms.length > 0 ? (
                  <PosterPlatforms>
                    <GamePlatformBadges platforms={item.platforms} />
                  </PosterPlatforms>
                ) : null}

                {footer}
              </PosterBottom>
            </PosterBody>
          </PosterCard>
        </PosterLink>

        {quickActions ? (
          <PosterQuickActions>
            {item.released && quickActions.onToggleFavourite ? (
              <Tooltip
                title={
                  quickActions.isFavourite
                    ? t('details.actions.removeFavourite')
                    : t('details.actions.favourite')
                }
              >
                <PosterQuickActionButton
                  type="button"
                  active={quickActions.isFavourite}
                  disabled={quickActions.isFavouritePending}
                  onClick={(event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    quickActions.onToggleFavourite?.()
                  }}
                  aria-label={
                    quickActions.isFavourite
                      ? t('details.actions.removeFavourite')
                      : t('details.actions.favourite')
                  }
                >
                  {quickActions.isFavouritePending ? <PendingIcon /> : <RssFeedRoundedIcon fontSize="small" />}
                </PosterQuickActionButton>
              </Tooltip>
            ) : null}

            {item.released && quickActions.isFavourite && quickActions.onToggleConsumed ? (
              <Tooltip title={consumedLabel}>
                <PosterQuickActionButton
                  type="button"
                  active={quickActions.isConsumed}
                  disabled={quickActions.isConsumedPending}
                  onClick={(event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    quickActions.onToggleConsumed?.()
                  }}
                  aria-label={consumedLabel}
                >
                  {quickActions.isConsumedPending ? <PendingIcon /> : <TaskAltRoundedIcon fontSize="small" />}
                </PosterQuickActionButton>
              </Tooltip>
            ) : null}

            {item.mediaType === 'tv' && item.released && quickActions.isFavourite && quickActions.onToggleAbandoned ? (
              <Tooltip title={abandonedLabel}>
                <PosterQuickActionButton
                  type="button"
                  active={quickActions.isAbandoned}
                  tone="danger"
                  disabled={quickActions.isAbandonedPending}
                  onClick={(event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    quickActions.onToggleAbandoned?.()
                  }}
                  aria-label={abandonedLabel}
                >
                  {quickActions.isAbandonedPending ? <PendingIcon /> : <BlockRoundedIcon fontSize="small" />}
                </PosterQuickActionButton>
              </Tooltip>
            ) : null}

            {!item.released && quickActions.onToggleWishlist ? (
              <Tooltip
                title={
                  quickActions.isWishlisted
                    ? t('details.actions.removeWishlist')
                    : t('details.actions.wishlist')
                }
              >
                <PosterQuickActionButton
                  type="button"
                  active={quickActions.isWishlisted}
                  disabled={quickActions.isWishlistPending}
                  onClick={(event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    quickActions.onToggleWishlist?.()
                  }}
                  aria-label={
                    quickActions.isWishlisted
                      ? t('details.actions.removeWishlist')
                      : t('details.actions.wishlist')
                  }
                >
                  {quickActions.isWishlistPending ? <PendingIcon /> : <BookmarkRoundedIcon fontSize="small" />}
                </PosterQuickActionButton>
              </Tooltip>
            ) : null}
          </PosterQuickActions>
        ) : null}
      </PosterRoot>

      <InfoDrawer
        open={isDescriptionOpen}
        onClose={() => {
          setIsDescriptionOpen(false)
        }}
        title={item.title}
        description={trimmedDescription}
        imageUrl={item.imageUrl}
        eyebrow={eyebrow ?? item.year}
        ctaLabel={ctaLabel}
        onCtaClick={() => {
          setIsDescriptionOpen(false)
          openDetails()
        }}
      />
    </>
  )
}
