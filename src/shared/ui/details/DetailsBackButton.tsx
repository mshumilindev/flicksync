import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import { Box } from '@mui/material'
import type { ReactNode } from 'react'

import { ActionButton } from '@/pages/details/DetailsPage.styles'
import { Tooltip } from '@/shared/ui/Tooltip'

type DetailsBackButtonProps = {
  title: string
  onBack: () => void
  children?: ReactNode
}

export const DetailsBackButton = ({ title, onBack, children }: DetailsBackButtonProps) => {
  return (
    <Box
      sx={{
        position: 'absolute',
        left: -68,
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 12,
        display: 'grid',
        gap: 1.25,
        '@media (max-width: 720px)': {
          left: 0,
          top: -56,
          transform: 'none',
        },
      }}
    >
      <Tooltip title={title}>
        <ActionButton onClick={onBack}>
          <ArrowBackRoundedIcon />
        </ActionButton>
      </Tooltip>
      {children}
    </Box>
  )
}
