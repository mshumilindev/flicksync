import { Box, IconButton, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import { backdropFallbackAfter } from '@/shared/ui/images/fallbackStyles'

import { Card } from '@/shared/ui/Card'
import { Tooltip } from '@/shared/ui/Tooltip'

export const PageRoot = styled(Box)({
  minHeight: '100vh',
  padding: '88px 24px 40px',
})

export const PageState = styled(Box)({
  minHeight: '100vh',
  display: 'grid',
  placeItems: 'center',
  padding: '24px',
})

export const Content = styled(Box)({
  width: '100%',
  maxWidth: '1320px',
  margin: '0 auto',
  display: 'grid',
  gap: '24px',
})

export const HeaderCard = styled(Card)({
  padding: '28px',
})

export const HeaderLayout = styled(Box)(({ theme }) => ({
  display: 'grid',
  gap: '20px',
  gridTemplateColumns: '200px minmax(0, 1fr)',
  alignItems: 'center',
  [theme.breakpoints.down('sm')]: {
    gridTemplateColumns: '1fr',
  },
}))

export const SeasonImage = styled('img')({
  width: '100%',
  maxWidth: '200px',
  aspectRatio: '2 / 3',
  objectFit: 'cover',
  borderRadius: '22px',
  border: '1px solid rgba(255,255,255,0.08)',
})

export const SeasonImageFallback = styled(Box)({
  position: 'relative',
  width: '100%',
  maxWidth: '200px',
  aspectRatio: '2 / 3',
  borderRadius: '22px',
  border: '1px solid rgba(255,255,255,0.08)',
  background:
    'radial-gradient(circle at top, rgba(255,122,26,0.22) 0%, rgba(255,122,26,0) 36%), linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.014) 100%)',
  '&::after': backdropFallbackAfter,
})

export const Eyebrow = styled(Typography)({
  fontSize: '0.82rem',
  lineHeight: 1.2,
  fontWeight: 700,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: 'rgba(255, 255, 255, 0.54)',
})

export const Title = styled(Typography)({
  marginTop: '14px',
  fontSize: 'clamp(2.1rem, 5vw, 4rem)',
  lineHeight: 0.98,
  fontWeight: 800,
  letterSpacing: '-0.05em',
})

export const Description = styled(Typography)({
  marginTop: '16px',
  maxWidth: '64ch',
  fontSize: '0.94rem',
  lineHeight: 1.58,
  color: 'rgba(232,236,243,0.68)',
})

export const EpisodeGrid = styled(Box)({
  display: 'grid',
  gap: '40px 16px',
  gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
  alignItems: 'stretch',

  '& > *': {
    height: '100%',
  },

  '@media (max-width: 1280px)': {
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  },
  '@media (max-width: 920px)': {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  },
  '@media (max-width: 640px)': {
    gridTemplateColumns: '1fr',
  },
})

export const EpisodeCard = styled(Box)({
  position: 'relative',
  display: 'grid',
  height: '100%',
})

export const EpisodeCardActions = styled(Box)({
  position: 'absolute',
  top: '10px',
  right: '56px',
  zIndex: 4,
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  pointerEvents: 'auto',
})

export const ActionsRow = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '12px',
  marginTop: '18px',
})

export const StatusButton = styled(IconButton, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'tone',
})<{ active?: boolean; tone?: 'season' | 'episode' }>(
  ({ active = false, tone = 'season' }) => ({
    width: 42,
    height: 42,
    color: active ? '#08110c' : 'rgba(255,255,255,0.9)',
    background: active
      ? tone === 'season'
        ? 'linear-gradient(135deg, #62de8e 0%, #2ab96c 100%)'
        : 'linear-gradient(135deg, #ffd03d 0%, #ffac1c 100%)'
      : 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.08)',
    boxShadow:
      '0 10px 24px rgba(0,0,0,0.28), 0 0 0 1px rgba(255,188,128,0.08), 0 0 18px rgba(255,122,26,0.14)',
    transition: 'transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease, background 160ms ease',

    '&:hover': {
      transform: 'translateY(-1px)',
      borderColor: 'rgba(255,214,168,0.22)',
      boxShadow:
        '0 14px 28px rgba(0,0,0,0.32), 0 0 0 1px rgba(255,214,168,0.14), 0 0 22px rgba(255,122,26,0.24)',
    },
  }),
)

export const ActionTooltip = styled(Tooltip)({})
