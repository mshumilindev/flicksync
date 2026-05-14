import { Box, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { resetAppState } from '@/features/auth/resetAppState'
import { emitLocalDebugEvent, isLocalDebugMode } from '@/shared/devtools/localhostDiagnostics'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'

type RouterErrorFallbackProps = {
  error: Error
  reset: () => void
}

const getUserFacingErrorKey = (error: Error) => {
  const message = error.message.toLowerCase()

  if (message.includes('request failed with status 401') || message.includes('request failed with status 403')) {
    return 'appCrash.causes.access'
  }

  if (message.includes('request failed with status 404')) {
    return 'appCrash.causes.notFound'
  }

  if (
    message.includes('request failed with status 429') ||
    message.includes('request failed with status 500') ||
    message.includes('request failed with status 502') ||
    message.includes('request failed with status 503') ||
    message.includes('request failed with status 504')
  ) {
    return 'appCrash.causes.temporarilyUnavailable'
  }

  if (
    message.includes('failed to fetch') ||
    message.includes('networkerror') ||
    message.includes('load failed')
  ) {
    return 'appCrash.causes.connection'
  }

  if (
    message.includes('api key is missing') ||
    message.includes('unsupported section')
  ) {
    return 'appCrash.causes.configuration'
  }

  if (message.includes('season details are only available for tv titles')) {
    return 'appCrash.causes.wrongPage'
  }

  return 'appCrash.causes.generic'
}

export const RouterErrorFallback = ({ error, reset }: RouterErrorFallbackProps) => {
  const { t } = useTranslation()
  const [isResetting, setIsResetting] = useState(false)
  const userFacingErrorKey = getUserFacingErrorKey(error)
  const showDebugDetails = isLocalDebugMode()

  useEffect(() => {
    if (!showDebugDetails) {
      return
    }

    emitLocalDebugEvent({
      message: error.message || String(error),
      stack: error.stack ?? null,
      source: `router:${userFacingErrorKey}`,
      severity: 'error',
    })
  }, [error, showDebugDetails, userFacingErrorKey])

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        px: 2,
        py: 4,
      }}
    >
      <Card sx={{ width: 'min(680px, 100%)', p: 3 }}>
        <Typography sx={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff' }}>
          {t('appCrash.title')}
        </Typography>
        <Typography sx={{ mt: 1, color: 'rgba(232,236,243,0.72)', lineHeight: 1.6 }}>
          {t('appCrash.description')}
        </Typography>
        <Typography
          sx={{
            mt: 2,
            p: 1.5,
            borderRadius: '16px',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'rgba(255,255,255,0.84)',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            lineHeight: 1.6,
          }}
        >
          {t(userFacingErrorKey)}
        </Typography>
        {showDebugDetails ? (
          <Typography
            sx={{
              mt: 2,
              p: 1.5,
              borderRadius: '16px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'rgba(255,255,255,0.88)',
              fontFamily: 'monospace',
              fontSize: '0.82rem',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              lineHeight: 1.55,
            }}
          >
            {[
              `Debug key: ${userFacingErrorKey}`,
              `Message: ${error.message || String(error)}`,
              error.cause ? `Cause: ${String(error.cause)}` : null,
              error.stack ? `\nStack:\n${error.stack}` : null,
            ]
              .filter(Boolean)
              .join('\n')}
          </Typography>
        ) : null}
        <Box sx={{ mt: 2.5, display: 'flex', flexWrap: 'wrap', gap: 1.25 }}>
          <Button
            variant="outlined"
            onClick={() => {
              reset()
              window.location.reload()
            }}
          >
            {t('appCrash.reload')}
          </Button>
          <Button
            variant="contained"
            disabled={isResetting}
            onClick={() => {
              setIsResetting(true)
              void resetAppState()
            }}
          >
            {isResetting ? t('appCrash.resetting') : t('appCrash.resetApp')}
          </Button>
        </Box>
      </Card>
    </Box>
  )
}
