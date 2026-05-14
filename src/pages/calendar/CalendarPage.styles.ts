import { Box, IconButton, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import { backdropFallbackAfter } from '@/shared/ui/images/fallbackStyles'

import { Card } from '@/shared/ui/Card'

export const PageRoot = styled(Box)({
  minHeight: '100vh',
  padding: '88px 20px 40px',
})

export const Content = styled(Box)({
  width: '100%',
  maxWidth: 'none',
  margin: '0 auto',
  display: 'grid',
  gap: '24px',
})

export const HeaderCard = styled(Card)({
  padding: '28px',
})

export const MonthRow = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '16px',
})

export const MonthTitle = styled(Typography)({
  fontSize: 'clamp(2rem, 4vw, 3.5rem)',
  fontWeight: 800,
  letterSpacing: '-0.05em',
})

export const MonthButton = styled(IconButton)({
  width: '44px',
  height: '44px',
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.08)',
})

export const DayGroup = styled(Card)({
  padding: '18px',
})

export const DayTitle = styled(Typography)({
  fontSize: '1.1rem',
  fontWeight: 700,
})

export const EntriesList = styled(Box)({
  display: 'grid',
  gap: '10px',
  marginTop: '14px',
})

export const CalendarGrid = styled(Box)({
  display: 'grid',
  gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
  gap: '10px',
})

export const WeekdayCell = styled(Card)({
  padding: '14px',
  textAlign: 'center',
})

export const DayCell = styled(Card, {
  shouldForwardProp: (prop) => prop !== 'muted' && prop !== 'today',
})<{ muted?: boolean; today?: boolean }>(({ muted = false, today = false }) => ({
  minHeight: '154px',
  padding: '12px',
  opacity: muted ? 0.35 : 1,
  background: today
    ? 'radial-gradient(circle at top left, rgba(var(--space-orange-rgb), 0.16) 0%, rgba(var(--space-orange-rgb), 0.06) 24%, rgba(var(--space-orange-rgb), 0) 54%), linear-gradient(180deg, rgba(255,255,255,0.024) 0%, rgba(255,255,255,0.008) 100%)'
    : undefined,
  borderColor: today ? 'rgba(var(--space-orange-rgb), 0.34)' : undefined,
  boxShadow: today ? '0 0 0 1px rgba(var(--space-orange-rgb), 0.12), 0 10px 24px rgba(0,0,0,0.18)' : undefined,
}))

export const EntryButton = styled('button')({
  position: 'relative',
  display: 'block',
  width: '100%',
  padding: '8px',
  borderRadius: '12px',
  border: '1px solid rgba(255,255,255,0.06)',
  background: 'rgba(255,255,255,0.03)',
  color: 'inherit',
  textAlign: 'left',
  cursor: 'pointer',
})

export const EntryMutedContent = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'watched',
})<{ watched?: boolean }>(({ watched = false }) => ({
  display: 'grid',
  gridTemplateColumns: '42px minmax(0, 1fr)',
  alignItems: 'start',
  gap: '10px',
  minHeight: '100%',
  opacity: watched ? 0.68 : 1,
  filter: watched ? 'grayscale(0.52)' : 'none',
  transition: 'opacity 160ms ease, filter 160ms ease',

  '.calendar-entry:hover &, .calendar-entry:focus-visible &': {
    opacity: 1,
    filter: watched ? 'grayscale(0.28)' : 'none',
  },
}))

export const EntryImage = styled('img')({
  display: 'block',
  width: '42px',
  height: '58px',
  objectFit: 'cover',
  borderRadius: '9px',
})

export const EntryFallback = styled(Box)({
  position: 'relative',
  width: '42px',
  height: '58px',
  borderRadius: '9px',
  background:
    'radial-gradient(circle at top, rgba(255,122,26,0.24) 0%, rgba(255,122,26,0) 38%), linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.015) 100%)',
  '&::after': backdropFallbackAfter,
})

export const EntryBody = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-start',
  gap: '4px',
  minWidth: 0,
  minHeight: '58px',
})

export const EntryMeta = styled(Box)({
  marginTop: 'auto',
})

export const WatchedBadge = styled(Box)({
  position: 'absolute',
  top: '10px',
  right: '10px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '26px',
  height: '26px',
  borderRadius: '999px',
  background: 'linear-gradient(135deg, rgba(67, 186, 113, 0.24) 0%, rgba(37, 154, 84, 0.32) 100%)',
  border: '1px solid rgba(110, 231, 159, 0.28)',
  color: '#a7f3c2',
  boxShadow: '0 10px 18px rgba(8, 22, 13, 0.28), inset 0 1px 0 rgba(255,255,255,0.06)',
  filter: 'none',
  opacity: 1,
  zIndex: 2,
})
