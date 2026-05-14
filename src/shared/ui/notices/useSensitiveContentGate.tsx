import { Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material'
import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { fetchMediaDetailsEnhancements } from '@/features/discover/api'
import type { CatalogProvider, MediaType } from '@/features/discover/types'
import { queryClient } from '@/lib/query/queryClient'
import { Button } from '@/shared/ui/Button'

export const containsRussianWarning = (warnings: string[]) =>
  warnings.some((warning) => {
    const normalized = warning.toLowerCase()
    return normalized.includes('russian') || normalized.includes('russian federation')
  })

type PendingGate = {
  storageKey: string
}

export const getSensitiveContentStorageKey = (
  provider: CatalogProvider,
  mediaType: MediaType,
  sourceId: string,
) => `rf-warning:title:${provider}:${mediaType}:${sourceId}`

export const useSensitiveContentGate = () => {
  const { t } = useTranslation()
  const actionRef = useRef<null | (() => void)>(null)
  const [pendingGate, setPendingGate] = useState<PendingGate | null>(null)

  const dialog = useMemo(
    () => (
      <Dialog
        open={Boolean(pendingGate)}
        onClose={(_, reason) => {
          if (reason === 'backdropClick') {
            return
          }

          actionRef.current = null
          setPendingGate(null)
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
            onClick={() => {
              actionRef.current = null
              setPendingGate(null)
            }}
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
              if (typeof window !== 'undefined' && pendingGate) {
                window.sessionStorage.setItem(pendingGate.storageKey, 'accepted')
              }

              const pendingAction = actionRef.current
              actionRef.current = null
              setPendingGate(null)
              pendingAction?.()
            }}
            sx={{
              width: 'auto',
            }}
          >
            {t('details.russianPromptConfirm')}
          </Button>
        </DialogActions>
      </Dialog>
    ),
    [pendingGate, t],
  )

  const guardNavigation = async (
    provider: CatalogProvider,
    mediaType: MediaType,
    sourceId: string,
    onAccept: () => void,
  ) => {
    const storageKey = getSensitiveContentStorageKey(provider, mediaType, sourceId)

    if (typeof window !== 'undefined' && window.sessionStorage.getItem(storageKey) === 'accepted') {
      onAccept()
      return
    }

    try {
      const enhancements = await queryClient.fetchQuery({
        queryKey: ['media-enhancements', provider, mediaType, sourceId],
        queryFn: () => fetchMediaDetailsEnhancements(provider, mediaType, sourceId),
        staleTime: 1000 * 60 * 15,
        gcTime: 1000 * 60 * 45,
      })

      if (!containsRussianWarning(enhancements.warnings)) {
        onAccept()
        return
      }

      actionRef.current = onAccept
      setPendingGate({ storageKey })
    } catch {
      onAccept()
    }
  }

  return { guardNavigation, dialog }
}
