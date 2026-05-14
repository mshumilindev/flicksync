import { Box, Slider, Stack, Typography } from '@mui/material'

import { getRatingTone } from '@/shared/ui/ratings/ratingUtils'

type RatingSliderProps = {
  label: string
  value: number | null
  onChangeCommitted: (value: number | null) => void
  max?: number
}

export const RatingSlider = ({
  label,
  value,
  onChangeCommitted,
  max = 10,
}: RatingSliderProps) => {
  const tone = getRatingTone(value ?? max * 0.7, max)
  const marks = Array.from({ length: max + 1 }, (_, index) => ({
    value: index,
    label: String(index),
  }))

  return (
    <Stack spacing={1} sx={{ pb: 1.5 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Slider
        min={0}
        max={max}
        step={0.1}
        value={value ?? 0}
        onChangeCommitted={(_, nextValue) => {
          const numericValue = Array.isArray(nextValue) ? nextValue[0] : nextValue
          onChangeCommitted(Number(numericValue.toFixed(1)))
        }}
        marks={marks}
        sx={{
          color: tone.background,
          pb: 2.5,
          '& .MuiSlider-thumb': {
            boxShadow: '0 0 0 6px rgba(255,255,255,0.08)',
          },
        }}
      />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 0.5 }}>
        {marks.map((mark) => (
          <Typography
            key={mark.value}
            component="button"
            onClick={() => {
              onChangeCommitted(mark.value)
            }}
            sx={{
              border: 0,
              background: 'transparent',
              color: 'rgba(232,236,243,0.6)',
              cursor: 'pointer',
              fontSize: '0.72rem',
              p: 0,
            }}
          >
            {mark.label}
          </Typography>
        ))}
      </Box>
    </Stack>
  )
}
