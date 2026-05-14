import { Box, Skeleton, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'

import { Card } from '@/shared/ui/Card'

export const SectionCard = styled(Card)({
  padding: '22px',
})

export const SectionHeader = styled(Box)({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '16px',
  marginBottom: '18px',
})

export const SectionTitle = styled(Typography)({
  fontSize: '1.4rem',
  lineHeight: 1.1,
  fontWeight: 700,
  letterSpacing: '-0.04em',
})

export const PosterGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gap: '40px 16px',
  gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
  [theme.breakpoints.down('lg')]: {
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  },
  [theme.breakpoints.down('sm')]: {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  },
}))

export const SectionSkeletonCard = styled(Card)({
  padding: '22px',
})

export const SkeletonTitle = styled(Skeleton)({
  transform: 'none',
  borderRadius: '12px',
})
