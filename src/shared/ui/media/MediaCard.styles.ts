import { Box, Chip, Skeleton, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import { backdropFallbackAfter } from '@/shared/ui/images/fallbackStyles'

export const PosterLink = styled('div')({
  display: 'block',
  height: '100%',
  width: '100%',
  padding: 0,
  textAlign: 'left',
  cursor: 'pointer',
  color: 'inherit',
  textDecoration: 'none',
  borderRadius: '24px',
  outline: 'none',

  '&:focus-visible': {
    boxShadow:
      '0 0 0 1px rgba(255, 122, 26, 0.42), 0 0 0 6px rgba(255, 122, 26, 0.12)',
  },
})

export const PosterRoot = styled(Box)({
  position: 'relative',
  height: '100%',

  '&:hover .media-card__image, &:focus-within .media-card__image': {
    boxShadow:
      '0 28px 52px rgba(0, 0, 0, 0.42), -18px -18px 34px rgba(255, 122, 26, 0.34), 22px 22px 38px rgba(124, 70, 255, 0.28)',
    filter: 'saturate(1.16) brightness(1.09) contrast(1.04)',
  },

  '&:hover .media-card[data-muted="true"] .media-card__image, &:focus-within .media-card[data-muted="true"] .media-card__image': {
    filter: 'grayscale(0.55) saturate(0.65) brightness(1.02)',
    opacity: 0.78,
  },

  '&:hover .media-card__title, &:focus-within .media-card__title': {
    color: '#fff6ee',
    textShadow: '0 0 18px rgba(255, 122, 26, 0.28)',
  },

  '&:hover .media-card__glow, &:focus-within .media-card__glow': {
    opacity: 1,
  },
})

export const PosterCard = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  height: '100%',
  minHeight: '100%',
  borderRadius: '24px',
  transition:
    'box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1), background-color 220ms cubic-bezier(0.22, 1, 0.36, 1)',

  '&[data-muted="true"] .media-card__image': {
    filter: 'grayscale(1) saturate(0.4)',
    opacity: 0.52,
  },

  '&[data-muted="true"] .media-card__title': {
    color: 'rgba(232,236,243,0.78)',
  },
})

export const PosterImage = styled('img')({
  display: 'block',
  width: '100%',
  aspectRatio: '2 / 3',
  objectFit: 'cover',
  borderRadius: '20px',
  border: '1px solid rgba(255, 255, 255, 0.06)',
  background:
    'linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
  transition:
    'box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1), filter 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms cubic-bezier(0.22, 1, 0.36, 1)',
})

export const PosterFallback = styled(Box)({
  position: 'relative',
  width: '100%',
  aspectRatio: '2 / 3',
  borderRadius: '20px',
  border: '1px solid rgba(255, 255, 255, 0.06)',
  background:
    'radial-gradient(circle at top, rgba(255, 122, 26, 0.24) 0%, rgba(255, 122, 26, 0) 36%), linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.015) 100%)',
  transition:
    'box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1), filter 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms cubic-bezier(0.22, 1, 0.36, 1)',
  '&::after': backdropFallbackAfter,
})

export const PosterVisual = styled(Box)({
  position: 'relative',
})

export const PosterImageSkeleton = styled(Skeleton)({
  position: 'absolute',
  inset: 0,
  borderRadius: '20px',
  transform: 'none',
})

export const PosterVisualOverlay = styled(Box)({
  position: 'absolute',
  left: 12,
  right: 12,
  bottom: 12,
  zIndex: 2,
  pointerEvents: 'none',
})

export const PosterQuickActions = styled(Box)({
  position: 'absolute',
  top: 10,
  right: 10,
  zIndex: 3,
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  pointerEvents: 'auto',
})

export const PosterQuickActionButton = styled('button', {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'tone',
})<{ active?: boolean; tone?: 'default' | 'danger' }>(
  ({ active = false, tone = 'default' }) => ({
  width: 38,
  height: 38,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '999px',
  border: '1px solid rgba(255,255,255,0.14)',
  background: active
    ? tone === 'danger'
      ? 'linear-gradient(135deg, rgba(255, 115, 115, 0.98) 0%, rgba(212, 39, 57, 0.98) 100%)'
      : 'linear-gradient(135deg, rgba(98, 222, 142, 0.96) 0%, rgba(42, 185, 108, 0.96) 100%)'
    : 'linear-gradient(180deg, rgba(10,14,22,0.82) 0%, rgba(8,12,19,0.92) 100%)',
  color: active ? (tone === 'danger' ? '#fff4f4' : '#08110c') : 'rgba(248,250,252,0.96)',
  opacity: 0.62,
  cursor: 'pointer',
  boxShadow:
    '0 10px 24px rgba(0,0,0,0.28), 0 0 0 1px rgba(255,188,128,0.08), 0 0 18px rgba(255,122,26,0.14)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  transition: 'transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease, background 160ms ease',

  '&:hover': {
    opacity: 1,
    borderColor: 'rgba(255,214,168,0.24)',
    boxShadow:
      '0 14px 28px rgba(0,0,0,0.32), 0 0 0 1px rgba(255,214,168,0.14), 0 0 22px rgba(255,122,26,0.24)',
  },

  '&:focus-visible': {
    opacity: 1,
  },
}))

export const PosterGlow = styled(Box)({
  position: 'absolute',
  inset: '-12px',
  borderRadius: '26px',
  background:
    'radial-gradient(112% 88% at 0% 0%, rgba(255, 122, 26, 0.58) 0%, rgba(255, 122, 26, 0.28) 24%, rgba(255, 122, 26, 0) 52%), radial-gradient(108% 84% at 100% 100%, rgba(124, 70, 255, 0.48) 0%, rgba(124, 70, 255, 0.22) 22%, rgba(124, 70, 255, 0) 52%)',
  filter: 'blur(24px)',
  opacity: 0,
  transition: 'opacity 220ms cubic-bezier(0.22, 1, 0.36, 1)',
  pointerEvents: 'none',
})

export const PosterBody = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  flex: 1,
  minHeight: 0,
})

export const PosterTop = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  alignItems: 'flex-start',
  minHeight: '112px',
})

export const PosterBottom = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  marginTop: 'auto',
})

export const PosterTitle = styled(Typography)({
  fontSize: '0.98rem',
  lineHeight: 1.25,
  fontWeight: 600,
  minHeight: '2.5em',
  display: '-webkit-box',
  overflow: 'hidden',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  transition: 'color 180ms ease',
})

export const PosterEyebrow = styled(Typography)({
  marginBottom: '6px',
  fontSize: '0.72rem',
  lineHeight: 1.2,
  fontWeight: 700,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: 'rgba(255,255,255,0.52)',
})

export const PosterDescription = styled(Typography)({
  fontSize: '0.74rem',
  lineHeight: 1.38,
  minHeight: '2.76em',
  color: 'rgba(232, 236, 243, 0.56)',
  display: '-webkit-box',
  overflow: 'hidden',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
})

export const DescriptionActions = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  minHeight: '16px',
  marginTop: '1px',
  marginBottom: '11px',
})

export const DescriptionSeeAllButton = styled('span')({
  display: 'inline-flex',
  alignItems: 'center',
  padding: 0,
  color: 'rgba(255, 190, 146, 0.88)',
  fontSize: '0.72rem',
  lineHeight: 1,
  fontWeight: 700,
  cursor: 'pointer',
})

export const PosterMeta = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '6px',
  marginTop: 'auto',
  alignItems: 'flex-end',
  transition: 'transform 180ms ease',
})

export const PosterPlatforms = styled(Box)({
  marginTop: '8px',
})

export const PosterFooter = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px',
  alignItems: 'center',
})

export const MetaChip = styled(Chip)({
  height: '24px',
  borderRadius: '999px',
  background: 'rgba(255, 255, 255, 0.045)',
  border: '1px solid rgba(255, 255, 255, 0.045)',
  color: 'rgba(232, 236, 243, 0.62)',
  '& .MuiChip-label': {
    fontSize: '0.7rem',
    lineHeight: 1,
    paddingLeft: '8px',
    paddingRight: '8px',
  },
})

export const SkeletonPoster = styled(Skeleton)({
  transform: 'none',
  borderRadius: '20px',
})
