import { CssBaseline, ThemeProvider } from '@mui/material'
import { QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'

import '@/shared/i18n'

import { AuthBootstrap } from '@/app/providers/AuthBootstrap'
import { LanguageContentSync } from '@/app/providers/LanguageContentSync'
import { queryClient } from '@/lib/query/queryClient'
import { theme } from '@/shared/theme/theme'
import { ToastViewport } from '@/shared/ui/toasts/ToastViewport'

type AppProvidersProps = {
  children: ReactNode
}

export const AppProviders = ({ children }: AppProvidersProps) => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <AuthBootstrap />
        <LanguageContentSync />
        {children}
        <ToastViewport />
      </QueryClientProvider>
    </ThemeProvider>
  )
}
