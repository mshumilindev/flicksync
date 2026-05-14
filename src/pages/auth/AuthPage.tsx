import { Box, CircularProgress, Typography } from '@mui/material'
import { Navigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import logo from '@/assets/logo.png'
import { AuthEnvironmentError, signInWithGoogle } from '@/features/auth/api'
import { resetAppState } from '@/features/auth/resetAppState'
import { useAuthStore } from '@/lib/store/authStore'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'

const GoogleBrandIcon = () => {
  return (
    <Box
      component="span"
      aria-hidden="true"
      sx={{
        width: 'var(--auth-google-icon-size)',
        height: 'var(--auth-google-icon-size)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M21.8055 12.2273C21.8055 11.5182 21.7418 10.8364 21.6236 10.1818H12V14.1364H17.4991C17.2627 15.4091 16.5445 16.4864 15.4664 17.2136V19.7773H18.7673C20.6991 18 21.8055 15.3818 21.8055 12.2273Z"
          fill="var(--google-blue)"
        />
        <path
          d="M12 22C14.7591 22 17.0718 21.0864 18.7673 19.7773L15.4664 17.2136C14.5527 17.8227 13.3827 18.1818 12 18.1818C9.34091 18.1818 7.09182 16.3864 6.28636 13.9727H2.87636V16.6182C4.56273 19.9682 8.03182 22 12 22Z"
          fill="var(--google-green)"
        />
        <path
          d="M6.28636 13.9727C6.08182 13.3636 5.96364 12.7136 5.96364 12.0455C5.96364 11.3773 6.08182 10.7273 6.28636 10.1182V7.47273H2.87636C2.18545 8.85 1.79091 10.4 1.79091 12.0455C1.79091 13.6909 2.18545 15.2409 2.87636 16.6182L6.28636 13.9727Z"
          fill="var(--google-yellow)"
        />
        <path
          d="M12 5.90909C13.5082 5.90909 14.8636 6.42727 15.9318 7.44545L18.84 4.53727C17.0673 2.89182 14.7545 1.89091 12 1.89091C8.03182 1.89091 4.56273 3.92273 2.87636 7.47273L6.28636 10.1182C7.09182 7.70454 9.34091 5.90909 12 5.90909Z"
          fill="var(--google-red)"
        />
      </svg>
    </Box>
  )
}

export const AuthPage = () => {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const [isLoading, setIsLoading] = useState(false)
  const [isResetting, setIsResetting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  if (!isAuthResolved) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          backgroundColor: 'transparent',
        }}
      >
        <CircularProgress
          sx={{
            color: 'var(--space-orange)',
          }}
        />
      </Box>
    )
  }

  if (user) {
    return <Navigate to="/" />
  }

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true)
      setErrorMessage(null)
      await signInWithGoogle()
    } catch (error) {
      if (error instanceof AuthEnvironmentError) {
        setErrorMessage(t(`auth.errors.${error.code}`))
        return
      }

      setErrorMessage(t('auth.errors.generic'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        px: {
          xs: 2,
          sm: 3,
        },
        py: 3,
        position: 'relative',
        zIndex: 1,
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 'var(--auth-card-max-width)',
          px: {
            xs: 'var(--auth-card-padding-x-mobile)',
            sm: 'var(--auth-card-padding-x)',
          },
          py: {
            xs: 'var(--auth-card-padding-y-mobile)',
            sm: 'var(--auth-card-padding-y)',
          },
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gap: 'var(--auth-content-gap)',
            justifyItems: 'center',
            textAlign: 'center',
          }}
        >
          <Box
            component="img"
            src={logo}
            alt={t('auth.logoAlt')}
            sx={{
              width: '100%',
              maxWidth: 'var(--auth-logo-width)',
              height: 'auto',
              objectFit: 'contain',
              userSelect: 'none',
              pointerEvents: 'none',
            }}
          />

          <Box
            sx={{
              display: 'grid',
              gap: 'var(--auth-text-gap)',
              width: '100%',
            }}
          >
            <Typography
              component="h1"
              sx={{
                m: 0,
                fontSize: {
                  xs: 'var(--auth-title-size-mobile)',
                  sm: 'var(--auth-title-size)',
                },
                lineHeight: 'var(--auth-title-line-height)',
                letterSpacing: 'var(--auth-title-letter-spacing)',
                fontWeight: 'var(--auth-title-weight)',
                color: 'var(--auth-title-color)',
              }}
            >
              {t('auth.title')}
            </Typography>

            <Typography
              sx={{
                maxWidth: 'var(--auth-subtitle-max-width)',
                mx: 'auto',
                fontSize: {
                  xs: 'var(--auth-subtitle-size-mobile)',
                  sm: 'var(--auth-subtitle-size)',
                },
                lineHeight: 'var(--auth-subtitle-line-height)',
                letterSpacing: 'var(--auth-subtitle-letter-spacing)',
                fontWeight: 'var(--auth-subtitle-weight)',
                color: 'var(--auth-subtitle-color)',
              }}
            >
              {t('auth.subtitle')}
            </Typography>
          </Box>

          <Box
            sx={{
              width: '100%',
              mt: 'var(--auth-actions-margin-top)',
              p: {
                xs: 'var(--auth-actions-padding-mobile)',
                sm: 'var(--auth-actions-padding)',
              },
            }}
          >
            <Button
              variant="outlined"
              fullWidth
              startIcon={<GoogleBrandIcon />}
              onClick={() => {
                void handleGoogleLogin()
              }}
              disabled={isLoading}
            >
              {isLoading ? t('auth.signingIn') : t('auth.continueWithGoogle')}
            </Button>

            {errorMessage ? (
              <Box sx={{ mt: 1.5, display: 'grid', gap: 1.25, textAlign: 'left' }}>
                <Typography
                  sx={{
                    color: 'rgba(255, 184, 184, 0.92)',
                    fontSize: '0.9rem',
                    lineHeight: 1.5,
                  }}
                >
                  {errorMessage}
                </Typography>
                <Button
                  variant="outlined"
                  disabled={isResetting}
                  onClick={() => {
                    setIsResetting(true)
                    void resetAppState()
                  }}
                >
                  {isResetting ? t('appCrash.resetting') : t('appCrash.resetApp')}
                </Button>
              </Box>
            ) : null}
          </Box>
        </Box>
      </Card>
    </Box>
  )
}
