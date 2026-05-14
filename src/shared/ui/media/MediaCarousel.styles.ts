import { Box, IconButton } from '@mui/material'
import { styled } from '@mui/material/styles'

import { Card } from '@/shared/ui/Card'

export const CarouselCard = styled(Card)<{ subtle?: boolean }>(({ subtle = false }) => ({
  padding: subtle ? '16px' : '22px',
  background: subtle ? 'rgba(255,255,255,0.012)' : undefined,
  borderColor: subtle ? 'rgba(255,255,255,0.03)' : undefined,
  boxShadow: subtle ? '0 8px 24px rgba(0,0,0,0.16)' : undefined,
}))

export const CarouselHeader = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '16px',
  marginBottom: '14px',
})

export const CarouselActions = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
})

export const CarouselViewport = styled(Box)({
  overflowX: 'auto',
  overflowY: 'hidden',
  scrollbarWidth: 'none',
  msOverflowStyle: 'none',

  '&::-webkit-scrollbar': {
    display: 'none',
  },
})

export const CarouselTrack = styled(Box)({
  display: 'flex',
  gap: '16px',
  width: 'max-content',
  minWidth: '100%',
  scrollSnapType: 'x proximity',
})

export const CarouselItem = styled(Box)({
  flex: '0 0 min(220px, calc((100% - 80px) / 6))',
  minWidth: '200px',
  scrollSnapAlign: 'start',
})

export const CarouselButton = styled(IconButton)({
  width: 40,
  height: 40,
  color: 'rgba(255,255,255,0.88)',
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.08)',

  '&:hover': {
    background: 'rgba(255,255,255,0.1)',
  },

  '&.Mui-disabled': {
    color: 'rgba(255,255,255,0.26)',
    borderColor: 'rgba(255,255,255,0.04)',
  },
})
