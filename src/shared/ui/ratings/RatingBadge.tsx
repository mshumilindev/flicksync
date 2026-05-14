import { Box, Chip } from '@mui/material'

import { getRatingTone } from '@/shared/ui/ratings/ratingUtils'

type RatingBadgeProps = {
  value: number
  source: string
  size?: 'small' | 'medium'
  scale?: number
}

const getSourceMark = (source: string) => {
  if (source === 'IMDb') {
    return {
      label: 'IMDb',
      background: '#f5c518',
      color: '#171717',
    }
  }

  if (source === 'Rotten Tomatoes') {
    return {
      label: '🍅 RT',
      background: '#fa320a',
      color: '#fff7f4',
    }
  }

  if (source === 'RAWG') {
    return {
      label: 'RAWG',
      background: 'rgba(255,255,255,0.16)',
      color: '#f8fafc',
    }
  }

  return {
    label: source,
    background: 'rgba(255,255,255,0.14)',
    color: '#f8fafc',
  }
}

const formatRatingValue = (value: number, scale: number, source: string) => {
  if (source === 'Rotten Tomatoes' || scale === 100) {
    return `${Math.round(value)}%`
  }

  return value.toFixed(1)
}

export const RatingBadge = ({
  value,
  source,
  size = 'medium',
  scale = 10,
}: RatingBadgeProps) => {
  const tone = getRatingTone(value, scale)
  const mark = getSourceMark(source)

  return (
    <Chip
      size={size}
      label={
        <Box
          component="span"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: size === 'small' ? 0.75 : 1,
          }}
        >
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: size === 'small' ? 28 : 34,
              px: size === 'small' ? 0.55 : 0.8,
              py: size === 'small' ? 0.12 : 0.18,
              borderRadius: '999px',
              background: mark.background,
              color: mark.color,
              fontSize: size === 'small' ? '0.63rem' : '0.68rem',
              fontWeight: 900,
              letterSpacing: source === 'RAWG' ? '0.05em' : '0.02em',
              lineHeight: 1.2,
            }}
          >
            {mark.label}
          </Box>
          <Box component="span">{formatRatingValue(value, scale, source)}</Box>
        </Box>
      }
      sx={{
        background: tone.background,
        border: `1px solid ${tone.border}`,
        color: tone.color,
        fontWeight: 700,
        '& .MuiChip-label': {
          display: 'inline-flex',
          alignItems: 'center',
          px: size === 'small' ? 1 : 1.15,
          py: size === 'small' ? 0.4 : 0.5,
        },
      }}
    />
  )
}
