import { Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/shared/ui/Button'
import { containsRussianWarning } from '@/shared/ui/notices/useSensitiveContentGate'

type RussianContentPromptProps = {
  warnings: string[]
  storageKey: string
  onDecline: () => void
}

export const RussianContentPrompt = ({
  warnings,
  storageKey,
  onDecline,
}: RussianContentPromptProps) => {
  const { t } = useTranslation()
  const shouldPrompt = useMemo(() => containsRussianWarning(warnings), [warnings])
  const [isAccepted, setIsAccepted] = useState(() => {
    if (typeof window === 'undefined') {
      return false
    }

    return window.sessionStorage.getItem(storageKey) === 'accepted'
  })

  if (!shouldPrompt) {
    return null
  }

  return (
    <Dialog
      open={!isAccepted}
      onClose={(_, reason) => {
        if (reason === 'backdropClick') {
          return
        }

        onDecline()
      }}
      slotProps={{
        paper: {
          sx: {
            borderRadius: '24px',
            background:
              'linear-gradient(180deg, rgba(18,10,10,0.96) 0%, rgba(10,8,9,0.98) 100%)',
            border: '1px solid rgba(255,80,80,0.22)',
            color: 'rgba(244, 246, 250, 0.96)',
            boxShadow: '0 28px 80px rgba(0,0,0,0.46)',
          },
        },
      }}
    >
      <DialogTitle sx={{ color: 'rgba(255,240,240,0.96)', fontWeight: 800 }}>
        {t('details.russianPromptTitle')}
      </DialogTitle>
      <DialogContent>
        <Typography sx={{ color: 'rgba(240, 232, 232, 0.82)', maxWidth: '42ch' }}>
          {t('details.russianPromptBody')}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button
          variant="outlined"
          onClick={onDecline}
          sx={{
            color: 'rgba(255,255,255,0.8)',
            width: 'auto',
          }}
        >
          {t('details.russianPromptCancel')}
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            if (typeof window !== 'undefined') {
              window.sessionStorage.setItem(storageKey, 'accepted')
            }
            setIsAccepted(true)
          }}
          sx={{
            width: 'auto',
          }}
        >
          {t('details.russianPromptConfirm')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
