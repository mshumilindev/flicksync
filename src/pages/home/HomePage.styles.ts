import { Box, Typography } from '@mui/material'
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
  gap: '24px',
})

export const HeroCard = styled(Card)({
  padding: '32px',
})

export const HeroEyebrow = styled(Typography)({
  fontSize: '0.82rem',
  lineHeight: 1.2,
  fontWeight: 700,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: 'rgba(255, 255, 255, 0.54)',
})

export const HeroTitle = styled(Typography)(({ theme }) => ({
  marginTop: '18px',
  maxWidth: '12ch',
  fontSize: 'clamp(2.8rem, 7vw, 5.8rem)',
  lineHeight: 0.94,
  fontWeight: 800,
  letterSpacing: '-0.06em',
  [theme.breakpoints.down('sm')]: {
    maxWidth: '10ch',
  },
}))

export const HeroDescription = styled(Typography)({
  marginTop: '20px',
  maxWidth: '60ch',
  fontSize: '1.1rem',
  lineHeight: 1.55,
  color: 'rgba(232, 236, 243, 0.72)',
})

export const NoticeCard = styled(Card)({
  padding: '18px 20px',
})

export const NoticeTitle = styled(Typography)({
  fontWeight: 700,
  color: 'rgba(248,250,252,0.94)',
})

export const SectionsGrid = styled(Box)({
  display: 'grid',
  gap: '24px',
})

export const AttributionText = styled(Typography)({
  marginTop: '8px',
  color: 'rgba(232, 236, 243, 0.46)',
  textAlign: 'center',
})

export const AttributionLink = styled('a')({
  color: 'inherit',
  textDecorationColor: 'rgba(255, 122, 26, 0.32)',
})

export const DashboardCard = styled(Card)({
  padding: '26px',
  background:
    'radial-gradient(circle at top left, rgba(255,122,26,0.12) 0%, rgba(255,122,26,0.04) 24%, rgba(255,122,26,0) 48%), radial-gradient(circle at bottom right, rgba(124,70,255,0.16) 0%, rgba(124,70,255,0.06) 24%, rgba(124,70,255,0) 50%), linear-gradient(180deg, rgba(255,255,255,0.014) 0%, rgba(255,255,255,0.006) 100%)',
})

export const DashboardHero = styled(Box)({
  display: 'grid',
  gap: '12px',
})

export const DashboardStoryCard = styled(Card)({
  position: 'relative',
  overflow: 'hidden',
  padding: '14px 18px 14px',
  minHeight: 'unset',
  background:
    'radial-gradient(circle at 16% 18%, rgba(133, 84, 255, 0.26) 0%, rgba(133, 84, 255, 0.08) 24%, rgba(133, 84, 255, 0) 52%), radial-gradient(circle at 88% 14%, rgba(103, 214, 255, 0.18) 0%, rgba(103, 214, 255, 0.06) 22%, rgba(103, 214, 255, 0) 48%), linear-gradient(160deg, rgba(18,22,40,0.98) 0%, rgba(11,15,28,0.98) 100%)',
  border: '1px solid rgba(169, 138, 255, 0.18)',
})

export const DashboardStoryGlow = styled(Box)({
  position: 'absolute',
  inset: 'auto -60px -90px auto',
  width: '240px',
  height: '240px',
  borderRadius: '999px',
  background:
    'radial-gradient(circle, rgba(119, 74, 245, 0.32) 0%, rgba(119, 74, 245, 0.12) 36%, rgba(119, 74, 245, 0) 72%)',
  filter: 'blur(10px)',
  pointerEvents: 'none',
})

export const DashboardStoryIconWrap = styled(Box)({
  width: '100px',
  height: '100px',
  display: 'grid',
  placeItems: 'center',
  flexShrink: 0,
  borderRadius: '12px',
  color: '#ffffff',
  background:
    'linear-gradient(160deg, rgba(129, 80, 247, 0.96) 0%, rgba(73, 38, 163, 0.98) 100%)',
  boxShadow:
    '0 12px 22px rgba(35, 16, 84, 0.28), inset 0 1px 0 rgba(255,255,255,0.1)',
})

export const DashboardStoryLayout = styled(Box)({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  gap: '12px',
  alignItems: 'center',
})

export const DashboardStoryValue = styled(Typography)({
  marginTop: '0',
  fontSize: 'clamp(2.2rem, 5vw, 3.6rem)',
  lineHeight: 0.9,
  fontWeight: 900,
  letterSpacing: '-0.08em',
  color: '#ffffff',
})

export const DashboardStoryText = styled(Typography)({
  marginTop: '4px',
  maxWidth: '46ch',
  fontSize: '0.88rem',
  lineHeight: 1.42,
  color: 'rgba(237,240,255,0.82)',
})

export const DashboardSidebarCard = styled(Card)({
  padding: '22px',
  display: 'grid',
  gap: '14px',
  alignContent: 'start',
  background:
    'linear-gradient(180deg, rgba(18,21,36,0.94) 0%, rgba(11,14,25,0.98) 100%)',
})

export const DashboardSidebarLabel = styled(Typography)({
  fontSize: '0.76rem',
  lineHeight: 1.2,
  fontWeight: 800,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: 'rgba(232,236,243,0.54)',
})

export const DashboardSidebarValue = styled(Typography)({
  fontSize: 'clamp(1.8rem, 4vw, 3rem)',
  lineHeight: 0.96,
  fontWeight: 900,
  letterSpacing: '-0.06em',
  color: '#ffffff',
})

export const DashboardSidebarText = styled(Typography)({
  fontSize: '0.92rem',
  lineHeight: 1.6,
  color: 'rgba(232,236,243,0.74)',
})

export const DashboardTabsWrap = styled(Box)({
  marginTop: '10px',
})

export const PriorityQueueCard = styled(Card)({
  padding: '24px',
  background:
    'radial-gradient(circle at top left, rgba(255,122,26,0.15) 0%, rgba(255,122,26,0.06) 20%, rgba(255,122,26,0) 42%), radial-gradient(circle at top right, rgba(124,70,255,0.14) 0%, rgba(124,70,255,0.05) 22%, rgba(124,70,255,0) 48%), linear-gradient(180deg, rgba(255,255,255,0.018) 0%, rgba(255,255,255,0.008) 100%)',
  border: '1px solid rgba(255,255,255,0.08)',
})

export const PriorityQueueHeader = styled(Box)({
  display: 'grid',
  gap: '8px',
  marginBottom: '18px',
})

export const PriorityQueueTitle = styled(Typography)({
  fontSize: '1.45rem',
  lineHeight: 1.08,
  fontWeight: 800,
  letterSpacing: '-0.05em',
})

export const PriorityQueueDescription = styled(Typography)({
  color: 'rgba(232,236,243,0.72)',
  lineHeight: 1.55,
})

export const PriorityQueueGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gap: '28px 16px',
  gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
  [theme.breakpoints.down('lg')]: {
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  },
  [theme.breakpoints.down('sm')]: {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  },
}))

export const DashboardStats = styled(Box)(({ theme }) => ({
  display: 'grid',
  gap: '12px',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  [theme.breakpoints.down('md')]: {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  },
}))

export const DashboardStat = styled(Card, {
  shouldForwardProp: (prop) => prop !== 'clickable',
})<{ clickable?: boolean }>(({ clickable = false }) => ({
  padding: '18px',
  ...(clickable
    ? {
        cursor: 'pointer',
      }
    : null),
}))

export const DashboardStatValue = styled(Typography)({
  fontSize: 'clamp(1.6rem, 4vw, 2.5rem)',
  lineHeight: 1,
  fontWeight: 800,
  letterSpacing: '-0.05em',
})

export const DashboardStatLabel = styled(Typography)({
  marginTop: '8px',
  color: 'rgba(232,236,243,0.72)',
})

export const DashboardTabDescription = styled(Typography)({
  marginTop: '14px',
  marginBottom: '14px',
  color: 'rgba(232,236,243,0.68)',
  lineHeight: 1.58,
})

export const SpotlightGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gap: '14px',
  gridTemplateColumns: 'minmax(0, 1.3fr) minmax(280px, 0.7fr)',
  [theme.breakpoints.down('md')]: {
    gridTemplateColumns: '1fr',
  },
}))

export const SpotlightCard = styled(Card)({
  padding: '18px',
})

export const SpotlightLayout = styled(Box)(({ theme }) => ({
  display: 'grid',
  gap: '16px',
  gridTemplateColumns: '220px minmax(0, 1fr)',
  alignItems: 'center',
  [theme.breakpoints.down('sm')]: {
    gridTemplateColumns: '1fr',
  },
}))

export const SpotlightPoster = styled('img')({
  width: '100%',
  aspectRatio: '2 / 3',
  objectFit: 'cover',
  borderRadius: '22px',
  border: '1px solid rgba(255,255,255,0.08)',
})

export const SpotlightPosterFallback = styled(Box)({
  position: 'relative',
  width: '100%',
  aspectRatio: '2 / 3',
  borderRadius: '22px',
  border: '1px solid rgba(255,255,255,0.08)',
  background:
    'radial-gradient(circle at top, rgba(255,122,26,0.22) 0%, rgba(255,122,26,0) 36%), linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.014) 100%)',
  '&::after': backdropFallbackAfter,
})

export const SpotlightEyebrow = styled(Typography)({
  fontSize: '0.8rem',
  lineHeight: 1.2,
  fontWeight: 700,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: 'rgba(255,255,255,0.58)',
})

export const SpotlightTitle = styled(Typography)({
  marginTop: '12px',
  fontSize: 'clamp(2rem, 4vw, 3.4rem)',
  lineHeight: 0.96,
  fontWeight: 800,
  letterSpacing: '-0.05em',
})

export const SpotlightDescription = styled(Typography)({
  marginTop: '10px',
  maxWidth: '56ch',
  color: 'rgba(232,236,243,0.74)',
  lineHeight: 1.6,
})

export const SpotlightMeta = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px',
  marginTop: '14px',
})

export const SpotlightRail = styled(Box)({
  display: 'grid',
  gap: '8px',
})

export const RailTitle = styled(Typography)({
  fontSize: '1rem',
  lineHeight: 1.1,
  fontWeight: 700,
  letterSpacing: '-0.03em',
})

export const RailList = styled(Box)({
  display: 'grid',
  gap: '8px',
})

export const RailItem = styled(Box)({
  display: 'grid',
  gridTemplateColumns: '56px minmax(0, 1fr)',
  gap: '12px',
  alignItems: 'center',
  padding: '10px',
  borderRadius: '18px',
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.05)',
  cursor: 'pointer',
})

export const RailItemImage = styled('img')({
  width: '56px',
  height: '76px',
  objectFit: 'cover',
  borderRadius: '14px',
})

export const RailItemFallback = styled(Box)({
  position: 'relative',
  width: '56px',
  height: '76px',
  borderRadius: '14px',
  background:
    'radial-gradient(circle at top, rgba(255,122,26,0.22) 0%, rgba(255,122,26,0) 36%), linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.014) 100%)',
  '&::after': backdropFallbackAfter,
})
