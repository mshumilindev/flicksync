import { Box, Chip, IconButton, Skeleton, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import { backdropFallbackAfter } from '@/shared/ui/images/fallbackStyles'

import { Card } from '@/shared/ui/Card'

export const PageState = styled(Box)({
  minHeight: '100vh',
  display: 'grid',
  placeItems: 'center',
  padding: '24px',
})

export const PageRoot = styled(Box)({
  minHeight: '100vh',
  padding: '88px 24px 40px',
})

export const Content = styled(Box)({
  width: '100%',
  maxWidth: '1320px',
  margin: '0 auto',
  display: 'grid',
  gap: '18px',
})

export const HeroRow = styled(Box)({
  position: 'relative',
  display: 'block',
})

export const HeroCard = styled(Card)({
  padding: 0,
  overflow: 'hidden',
})

export const Backdrop = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'imageUrl',
})<{ imageUrl: string | null }>(({ imageUrl }) => ({
  position: 'relative',
  minHeight: '420px',
  background: imageUrl
    ? `linear-gradient(180deg, rgba(4, 7, 12, 0.42) 0%, rgba(5, 8, 13, 0.9) 68%, rgba(6, 9, 14, 1) 100%), url(${imageUrl}) center/cover no-repeat`
    : 'linear-gradient(180deg, rgba(255,122,26,0.2) 0%, rgba(8,11,17,0.96) 70%, rgba(6,9,14,1) 100%)',

  '&::before': {
    content: '""',
    position: 'absolute',
    inset: 0,
    backdropFilter: 'blur(5px)',
    WebkitBackdropFilter: 'blur(5px)',
    background:
      'linear-gradient(180deg, rgba(3,6,10,0.26) 0%, rgba(4,7,12,0.52) 38%, rgba(4,7,12,0.88) 100%)',
  },
}))

export const HeroContent = styled(Box)(({ theme }) => ({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: '220px minmax(0, 1fr)',
  gap: '20px',
  alignItems: 'end',
  minHeight: '420px',
  padding: '24px',
  [theme.breakpoints.down('md')]: {
    gridTemplateColumns: '1fr',
    gap: '16px',
    minHeight: 'unset',
  },
}))

export const Poster = styled('img')({
  display: 'block',
  width: '100%',
  maxWidth: '220px',
  aspectRatio: '2 / 3',
  objectFit: 'cover',
  borderRadius: '24px',
  border: '1px solid rgba(255,255,255,0.08)',
})

export const PosterFallback = styled(Box)({
  position: 'relative',
  width: '100%',
  maxWidth: '220px',
  aspectRatio: '2 / 3',
  borderRadius: '24px',
  border: '1px solid rgba(255,255,255,0.08)',
  background:
    'radial-gradient(circle at top, rgba(255,122,26,0.24) 0%, rgba(255,122,26,0) 38%), linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.015) 100%)',
  '&::after': backdropFallbackAfter,
})

export const HeroEyebrow = styled(Typography)({
  fontSize: '0.74rem',
  lineHeight: 1.2,
  fontWeight: 700,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: 'rgba(255, 255, 255, 0.58)',
})

export const HeroTitle = styled(Typography)({
  marginTop: '10px',
  fontSize: 'clamp(2rem, 5vw, 3.8rem)',
  lineHeight: 0.95,
  fontWeight: 800,
  letterSpacing: '-0.05em',
})

export const HeroTagline = styled(Typography)({
  marginTop: '10px',
  maxWidth: '56ch',
  fontSize: '0.95rem',
  lineHeight: 1.42,
  color: 'rgba(232, 236, 243, 0.76)',
})

export const MetaRow = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '6px',
  marginTop: '14px',
})

export const MetaChip = styled(Chip)({
  background: 'rgba(255, 255, 255, 0.06)',
  color: 'rgba(232, 236, 243, 0.82)',
  border: '1px solid rgba(255,255,255,0.05)',
})

export const BodyGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gap: '18px',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  alignItems: 'stretch',
  [theme.breakpoints.down('md')]: {
    gridTemplateColumns: '1fr',
  },
}))

export const BodyCard = styled(Card)({
  padding: '20px',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
})

export const WarningCard = styled(Card)({
  padding: '18px 22px',
  border: '1px solid rgba(255, 170, 80, 0.18)',
  background:
    'linear-gradient(180deg, rgba(255, 152, 72, 0.12) 0%, rgba(255, 152, 72, 0.05) 100%)',
})

export const WarningTitle = styled(Typography)({
  fontSize: '0.78rem',
  lineHeight: 1.2,
  fontWeight: 800,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: 'rgba(255, 210, 170, 0.92)',
})

export const WarningText = styled(Typography)({
  marginTop: '10px',
  fontSize: '0.9rem',
  lineHeight: 1.55,
  color: 'rgba(248, 240, 228, 0.82)',
})

export const ActionsCard = styled(Card)({
  padding: '18px',
})

export const ActionsRow = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px',
  marginTop: '14px',
  alignItems: 'center',
})

export const ActionButton = styled(IconButton, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'tone',
})<{ active?: boolean; tone?: 'default' | 'danger' }>(
  ({ active = false, tone = 'default' }) => ({
  width: 46,
  height: 46,
  color: active ? (tone === 'danger' ? '#fff4f4' : '#08110c') : 'rgba(255,255,255,0.9)',
  background: active
    ? tone === 'danger'
      ? 'linear-gradient(135deg, rgba(255, 115, 115, 0.98) 0%, rgba(212, 39, 57, 0.98) 100%)'
      : 'linear-gradient(135deg, #62de8e 0%, #2ab96c 100%)'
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

export const SectionTitle = styled(Typography)({
  fontSize: '1.02rem',
  lineHeight: 1.15,
  fontWeight: 700,
  letterSpacing: '-0.03em',
})

export const BodyText = styled(Typography)({
  marginTop: '10px',
  fontSize: '0.84rem',
  lineHeight: 1.5,
  color: 'rgba(232, 236, 243, 0.68)',
})

export const FactList = styled(Box)({
  display: 'grid',
  gap: '10px',
  marginTop: '12px',
})

export const FactRow = styled(Box)({
  display: 'flex',
  justifyContent: 'space-between',
  gap: '16px',
  alignItems: 'baseline',
})

export const FactLabel = styled(Typography)({
  fontSize: '0.84rem',
  lineHeight: 1.5,
  color: 'rgba(232, 236, 243, 0.52)',
})

export const FactValue = styled(Box)({
  textAlign: 'right',
  color: 'rgba(232, 236, 243, 0.82)',
  fontSize: '0.84rem',
  lineHeight: 1.5,

  '& a': {
    color: 'inherit',
    textDecoration: 'none',
    fontWeight: 700,
  },

  '& a:hover': {
    color: '#fff4ea',
  },
})

export const FactLogoRow = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  gap: '6px',
})

export const FactLogoLink = styled('a')({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '26px',
  minWidth: '26px',
  padding: '5px 7px',
  borderRadius: '999px',
  background: '#ffffff',
  border: '1px solid rgba(255,255,255,0.34)',
  boxShadow: '0 8px 18px rgba(0,0,0,0.14)',
  transition: 'background 160ms ease, border-color 160ms ease, transform 160ms ease',

  '&:hover': {
    background: '#ffffff',
    borderColor: 'rgba(255,255,255,0.5)',
    transform: 'translateY(-1px)',
  },
})

export const FactLogoImage = styled('img')({
  display: 'block',
  maxWidth: '72px',
  maxHeight: '12px',
  width: 'auto',
  height: 'auto',
  objectFit: 'contain',
  filter: 'brightness(0.98) contrast(1.06)',
})

export const SeasonsGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gap: '40px 16px',
  gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
  alignItems: 'stretch',
  '& > *': {
    height: '100%',
  },
  [theme.breakpoints.down('lg')]: {
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  },
  [theme.breakpoints.down('sm')]: {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  },
}))

export const EpisodeRatingsCard = styled(Card)({
  padding: '20px',
  overflow: 'hidden',
})

export const EpisodeRatingsLayout = styled(Box)({
  marginTop: '14px',
  display: 'grid',
  gridTemplateColumns: '140px minmax(0, 1fr)',
  gap: '12px',
  alignItems: 'start',
})

export const EpisodeRatingsViewport = styled(Box)({
  minWidth: 0,
  overflow: 'hidden',
})

export const EpisodeRatingsScroller = styled(Box)({
  overflowX: 'auto',
  overflowY: 'hidden',
  paddingBottom: '6px',
  minWidth: 0,
})

export const EpisodeRatingsMatrix = styled(Box)({
  display: 'grid',
  gap: '0',
})

export const EpisodeRatingsSeasonColumn = styled(Box)({
  display: 'grid',
  minWidth: '140px',
})

export const EpisodeRatingsEpisodesColumn = styled(Box)({
  display: 'grid',
  width: 'max-content',
})

export const EpisodeRatingsSeasonRow = styled(Box)({
  display: 'grid',
  height: '96px',
  alignContent: 'center',
  padding: '12px 0',
  boxSizing: 'border-box',
  borderBottom: '1px solid rgba(255,255,255,0.08)',

  '&:first-of-type': {
    paddingTop: '4px',
  },

  '&:last-of-type': {
    paddingBottom: '0',
    borderBottom: 'none',
  },
})

export const EpisodeRatingsEpisodeRow = styled(Box)({
  display: 'grid',
  height: '96px',
  alignContent: 'center',
  padding: '12px 0',
  boxSizing: 'border-box',
  borderBottom: '1px solid rgba(255,255,255,0.08)',

  '&:first-of-type': {
    paddingTop: '4px',
  },

  '&:last-of-type': {
    paddingBottom: '0',
    borderBottom: 'none',
  },
})

export const EpisodeRatingsSeasonMeta = styled(Box)({
  display: 'grid',
  gap: '6px',
  minHeight: '72px',
  alignContent: 'center',
  alignSelf: 'center',
  paddingRight: '8px',
})

export const EpisodeRatingsSeasonLabel = styled(Typography)({
  fontSize: '0.82rem',
  lineHeight: 1.2,
  fontWeight: 800,
  letterSpacing: '-0.02em',
  color: 'rgba(255,255,255,0.84)',
  whiteSpace: 'nowrap',
})

export const EpisodeRatingsSeasonEpisodes = styled(Typography)({
  fontSize: '0.74rem',
  lineHeight: 1.3,
  color: 'rgba(232, 236, 243, 0.5)',
  whiteSpace: 'nowrap',
})

export const EpisodeRatingsRowGrid = styled(Box)({
  display: 'grid',
  gridAutoFlow: 'column',
  gridAutoColumns: 'minmax(62px, 62px)',
  gap: '8px',
})

export const EpisodeRatingsCell = styled('button', {
  shouldForwardProp: (prop) =>
    prop !== 'toneBackground' &&
    prop !== 'toneBorder' &&
    prop !== 'toneColor' &&
    prop !== 'dimmed',
})<{
  toneBackground: string
  toneBorder: string
  toneColor: string
  dimmed?: boolean
}>(({ toneBackground, toneBorder, toneColor, dimmed = false }) => ({
  display: 'grid',
  gap: '2px',
  alignContent: 'center',
  justifyItems: 'center',
  width: '62px',
  minWidth: '62px',
  minHeight: '62px',
  padding: '9px 6px',
  borderRadius: '999px',
  border: `1px solid ${toneBorder}`,
  background: toneBackground,
  color: toneColor,
  opacity: dimmed ? 0.56 : 1,
  cursor: 'pointer',
  transition: 'transform 160ms ease, border-color 160ms ease, opacity 160ms ease, filter 160ms ease',
  textDecoration: 'none',

  '&:hover': {
    transform: 'translateY(-1px)',
    filter: 'brightness(1.06)',
    opacity: 1,
  },
}))

export const EpisodeRatingsCellLabel = styled(Typography)({
  fontSize: '0.66rem',
  lineHeight: 1.1,
  fontWeight: 800,
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
})

export const EpisodeRatingsCellValue = styled(Typography)({
  fontSize: '0.84rem',
  lineHeight: 1.15,
  fontWeight: 800,
  whiteSpace: 'nowrap',
})

export const EpisodeRatingsHint = styled(Typography)({
  marginTop: '10px',
  fontSize: '0.8rem',
  lineHeight: 1.45,
  color: 'rgba(232, 236, 243, 0.56)',
})

export const DeveloperIdentity = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '12px',
})

export const DeveloperIcon = styled('img')({
  display: 'block',
  width: '36px',
  height: '36px',
  borderRadius: '10px',
  objectFit: 'cover',
  border: '1px solid rgba(255,255,255,0.08)',
})

export const SkeletonBlock = styled(Skeleton)({
  transform: 'none',
  borderRadius: '24px',
})
