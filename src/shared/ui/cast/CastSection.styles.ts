import { Box, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import { backdropFallbackAfter } from '@/shared/ui/images/fallbackStyles'

export const CastGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gap: '28px 16px',
  gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
  [theme.breakpoints.down('lg')]: {
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  },
  [theme.breakpoints.down('sm')]: {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  },
}))

export const CastGroups = styled(Box)({
  display: 'grid',
  gap: '24px',
})

export const CastGroup = styled(Box)({
  display: 'grid',
  gap: '14px',
})

export const CastGroupTitle = styled(Typography)({
  fontSize: '0.84rem',
  lineHeight: 1.2,
  fontWeight: 800,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: 'rgba(248,250,252,0.6)',
})

export const CastButton = styled('div')({
  display: 'grid',
  gridTemplateRows: 'auto auto',
  alignContent: 'start',
  gap: '12px',
  padding: 0,
  border: 0,
  background: 'transparent',
  textAlign: 'left',
  color: 'inherit',
  cursor: 'pointer',
  height: '100%',
})

export const CastPortrait = styled('img')({
  display: 'block',
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  borderRadius: '20px',
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(255,255,255,0.04)',
  transition:
    'box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1), filter 220ms cubic-bezier(0.22, 1, 0.36, 1)',
})

export const CastPortraitMuted = styled(CastPortrait)({
  filter: 'grayscale(1) brightness(0.9)',
})

export const CastMedia = styled(Box)({
  position: 'relative',
  aspectRatio: '2 / 3',
  overflow: 'hidden',
  borderRadius: '20px',
})

export const CastTopActions = styled(Box)({
  position: 'absolute',
  top: 10,
  right: 10,
  zIndex: 2,
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  pointerEvents: 'auto',
})

export const CastBottomContent = styled(Box)({
  display: 'grid',
  gap: '4px',
  minHeight: '52px',
  alignContent: 'start',
})

export const CastSignalOverlay = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'tone',
})<{ tone: 'russian' | 'ukrainian' | 'deceased' }>(({ tone }) => ({
  position: 'absolute',
  inset: 0,
  borderRadius: '20px',
  pointerEvents: 'none',
  background:
    tone === 'russian'
      ? 'linear-gradient(180deg, rgba(176, 18, 18, 0.08) 0%, rgba(176, 18, 18, 0.22) 100%)'
      : tone === 'deceased'
        ? 'linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.12) 100%)'
      : 'transparent',
}))

export const CastSignalBadge = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'tone',
})<{ tone: 'russian' | 'ukrainian' | 'deceased' }>(() => ({
  position: 'absolute',
  right: 10,
  bottom: 10,
  minWidth: 24,
  height: 24,
  padding: 0,
  borderRadius: 0,
  display: 'grid',
  placeItems: 'center',
  color: 'rgba(255,250,246,0.98)',
  background: 'transparent',
  border: 0,
  boxShadow: 'none',
  zIndex: 1,
  overflow: 'visible',
  lineHeight: 1,
  fontFamily:
    '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif',
}))

export const CastPortraitFallback = styled(Box)({
  position: 'relative',
  width: '100%',
  aspectRatio: '2 / 3',
  borderRadius: '20px',
  border: '1px solid rgba(255,255,255,0.08)',
  background:
    'radial-gradient(circle at top, rgba(255,122,26,0.22) 0%, rgba(255,122,26,0) 36%), linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.014) 100%)',
  '&::after': backdropFallbackAfter,
})

export const CastName = styled(Typography)({
  fontSize: '0.94rem',
  lineHeight: 1.28,
  fontWeight: 700,
  color: 'rgba(248,250,252,0.94)',
})

export const CastCharacter = styled(Typography)({
  marginTop: '6px',
  fontSize: '0.82rem',
  lineHeight: 1.4,
  color: 'rgba(232,236,243,0.6)',
})
