import LiveTvRoundedIcon from '@mui/icons-material/LiveTvRounded'
import MovieRoundedIcon from '@mui/icons-material/MovieRounded'
import SportsEsportsRoundedIcon from '@mui/icons-material/SportsEsportsRounded'
import { Box } from '@mui/material'

import type { MediaType } from '@/features/discover/types'

type MediaTypeBadgeProps = {
  mediaType: MediaType
}

const mediaTypeConfig: Record<
  MediaType,
  {
    label: string
    icon: typeof MovieRoundedIcon
    background: string
    border: string
    color: string
  }
> = {
  movie: {
    label: 'Movie',
    icon: MovieRoundedIcon,
    background: 'linear-gradient(135deg, rgba(255,122,26,0.18) 0%, rgba(255,90,41,0.12) 100%)',
    border: 'rgba(255,168,104,0.24)',
    color: 'rgba(255,234,220,0.96)',
  },
  tv: {
    label: 'TV Show',
    icon: LiveTvRoundedIcon,
    background: 'linear-gradient(135deg, rgba(73,145,255,0.18) 0%, rgba(91,119,255,0.12) 100%)',
    border: 'rgba(142,176,255,0.24)',
    color: 'rgba(230,240,255,0.96)',
  },
  game: {
    label: 'Game',
    icon: SportsEsportsRoundedIcon,
    background: 'linear-gradient(135deg, rgba(59,194,120,0.18) 0%, rgba(23,161,105,0.12) 100%)',
    border: 'rgba(106,224,160,0.24)',
    color: 'rgba(231,255,242,0.96)',
  },
}

export const MediaTypeBadge = ({ mediaType }: MediaTypeBadgeProps) => {
  const config = mediaTypeConfig[mediaType]
  const Icon = config.icon

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.65,
        alignSelf: 'flex-start',
        px: 1,
        py: 0.45,
        borderRadius: '999px',
        border: `1px solid ${config.border}`,
        background: config.background,
        color: config.color,
        fontSize: '0.67rem',
        lineHeight: 1,
        fontWeight: 800,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
      }}
    >
      <Icon sx={{ fontSize: '0.92rem' }} />
      {config.label}
    </Box>
  )
}
