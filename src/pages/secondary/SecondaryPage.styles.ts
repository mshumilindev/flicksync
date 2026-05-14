import { Box, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'

import { Card } from '@/shared/ui/Card'

export const PageRoot = styled(Box)({
  minHeight: '100vh',
  padding: '88px 24px 40px',
})

export const Content = styled(Box)({
  width: '100%',
  maxWidth: '980px',
  margin: '0 auto',
})

export const HeroCard = styled(Card)({
  padding: '32px',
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
  marginTop: '18px',
  fontSize: 'clamp(2.2rem, 6vw, 4rem)',
  lineHeight: 0.98,
  fontWeight: 800,
  letterSpacing: '-0.05em',
})

export const Description = styled(Typography)({
  marginTop: '18px',
  maxWidth: '56ch',
  fontSize: '1rem',
  lineHeight: 1.6,
  color: 'rgba(232, 236, 243, 0.72)',
})
