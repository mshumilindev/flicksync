import { Box, IconButton, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import { backdropFallbackAfter } from '@/shared/ui/images/fallbackStyles'

import { Card } from '@/shared/ui/Card'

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
  maxWidth: '1240px',
  margin: '0 auto',
  display: 'grid',
  gap: '24px',
})

export const HeroCard = styled(Card)({
  padding: '24px',
  overflow: 'visible',
})

export const HeroMedia = styled(Box)({
  position: 'relative',
  minHeight: '460px',
  background: 'rgba(255,255,255,0.02)',
  borderRadius: '24px',
  overflow: 'hidden',
})

export const HeroOverlay = styled(Box)({
  position: 'absolute',
  inset: 0,
  display: 'grid',
  alignItems: 'end',
  padding: '32px',
  background:
    'linear-gradient(180deg, rgba(3,6,10,0.08) 0%, rgba(3,6,10,0.3) 38%, rgba(3,6,10,0.9) 100%)',
})

export const HeroBody = styled(Box)({
  padding: '8px 4px 8px 0',
})

export const EpisodeImage = styled('img')({
  width: '100%',
  height: '100%',
  minHeight: '460px',
  objectFit: 'cover',
})

export const EpisodeImageFallback = styled(Box)({
  position: 'relative',
  width: '100%',
  minHeight: '460px',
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
  color: 'rgba(255,255,255,0.54)',
})

export const Title = styled(Typography)({
  marginTop: '16px',
  fontSize: 'clamp(2rem, 5vw, 3.8rem)',
  lineHeight: 0.96,
  fontWeight: 800,
  letterSpacing: '-0.05em',
})

export const Description = styled(Typography)({
  marginTop: '20px',
  fontSize: '0.94rem',
  lineHeight: 1.66,
  color: 'rgba(232,236,243,0.68)',
})

export const ActionsRow = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '12px',
  alignItems: 'center',
  marginTop: '22px',
})

export const ActionButton = styled(IconButton, {
  shouldForwardProp: (prop) => prop !== 'active',
})<{ active?: boolean }>(({ active = false }) => ({
  width: 42,
  height: 42,
  color: active ? '#08110c' : 'rgba(255,255,255,0.9)',
  background: active
    ? 'linear-gradient(135deg, #62de8e 0%, #2ab96c 100%)'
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
}))
