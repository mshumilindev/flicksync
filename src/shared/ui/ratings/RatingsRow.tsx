import { Stack } from '@mui/material'

import type { ExternalRating } from '@/features/discover/types'
import { RatingBadge } from '@/shared/ui/ratings/RatingBadge'

type RatingsRowProps = {
  primaryRating: number | null
  primaryScale: number
  primarySource: string
  secondaryRatings?: ExternalRating[]
  size?: 'small' | 'medium'
}

export const RatingsRow = ({
  primaryRating,
  primaryScale,
  primarySource,
  secondaryRatings = [],
  size = 'medium',
}: RatingsRowProps) => {
  const ratings = [
    ...(primaryRating != null
      ? [
          {
            source: primarySource,
            value: primaryRating,
            scale: primaryScale,
          },
        ]
      : []),
    ...secondaryRatings,
  ]

  if (ratings.length === 0) {
    return null
  }

  return (
    <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
      {ratings.map((rating) => (
        <RatingBadge
          key={`${rating.source}-${rating.scale}`}
          value={rating.value}
          scale={rating.scale}
          source={rating.source}
          size={size}
        />
      ))}
    </Stack>
  )
}
