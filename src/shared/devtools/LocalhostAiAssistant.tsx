import AutoFixHighRoundedIcon from '@mui/icons-material/AutoFixHighRounded'
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import TerminalRoundedIcon from '@mui/icons-material/TerminalRounded'
import { Box, Typography } from '@mui/material'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  LOCALHOST_DIAGNOSTICS_ENDPOINT,
  LOCAL_DEBUG_EVENT_NAME,
  type LocalDebugEventDetail,
  type ProjectDiagnosticsPayload,
  isLocalDebugMode,
} from '@/shared/devtools/localhostDiagnostics'

type DiagnosticListItem = {
  id: string
  message: string
  source: string
  severity: 'error' | 'warning'
  timestamp: number
}

type SeeAllTarget = {
  id: string
  label: string
  click: () => void
}

const MAX_RUNTIME_DIAGNOSTICS = 10
const MAX_CONSOLE_DIAGNOSTICS = 14
const MAX_SECTION_ITEMS = 12

const normalizeMessage = (message: string) => message.trim().replace(/\s+/g, ' ')

const stringifyConsoleArgs = (args: unknown[]) =>
  args
    .map((part) => {
      if (part instanceof Error) {
        return part.message || String(part)
      }

      if (typeof part === 'string') {
        return part
      }

      try {
        return JSON.stringify(part)
      } catch {
        return String(part)
      }
    })
    .filter(Boolean)
    .join(' ')

const createDiagnosticId = (message: string, source: string) => `${source}:${normalizeMessage(message).slice(0, 220)}`

const summarizeRuntimeDiagnostic = (message: string, t: (key: string) => string) => {
  const normalized = message.toLowerCase()

  if (normalized.includes('rendered more hooks than during the previous render')) {
    return t('devAssistant.hints.hooks')
  }

  if (normalized.includes('cannot read properties of undefined') || normalized.includes('is undefined')) {
    return t('devAssistant.hints.undefined')
  }

  if (normalized.includes('too many re-renders')) {
    return t('devAssistant.hints.rerenders')
  }

  if (normalized.includes('failed to fetch') || normalized.includes('networkerror') || normalized.includes('load failed')) {
    return t('devAssistant.hints.network')
  }

  if (normalized.includes('api key is missing') || normalized.includes('missing api key')) {
    return t('devAssistant.hints.apiKeys')
  }

  if (normalized.includes('unhandled promise rejection')) {
    return t('devAssistant.hints.promise')
  }

  return t('devAssistant.hints.generic')
}

const collectSeeAllTargets = (seeAllLabel: string, fallbackLabel: string) => {
  if (typeof document === 'undefined') {
    return []
  }

  const loweredSeeAll = seeAllLabel.trim().toLowerCase()
  return Array.from(document.querySelectorAll<HTMLElement>('button, [role="button"]'))
    .filter((element) => {
      if (!(element instanceof HTMLElement)) {
        return false
      }

      if (element.dataset.debugSeeAll === 'true') {
        return true
      }

      const text = element.innerText.trim().toLowerCase()
      return text === loweredSeeAll || text === 'see all'
    })
    .slice(0, 10)
    .map((element, index) => ({
      id: `${index}:${element.dataset.debugSeeAllLabel ?? element.innerText.trim()}`,
      label:
        element.dataset.debugSeeAllLabel?.trim() ||
        element.getAttribute('aria-label')?.trim() ||
        `${fallbackLabel} ${index + 1}`,
      click: () => {
        element.click()
      },
    }))
}

const SectionHeader = ({
  title,
  count,
  tone,
}: {
  title: string
  count: number
  tone: 'green' | 'blue' | 'yellow' | 'red'
}) => {
  const palette =
    tone === 'red'
      ? { border: 'rgba(255,120,120,0.2)', bg: 'rgba(255,120,120,0.07)', text: '#ffd9d9' }
      : tone === 'yellow'
        ? { border: 'rgba(255,214,92,0.2)', bg: 'rgba(255,214,92,0.07)', text: '#fff1b8' }
        : tone === 'blue'
          ? { border: 'rgba(109,227,255,0.2)', bg: 'rgba(109,227,255,0.07)', text: '#d6f9ff' }
          : { border: 'rgba(112,255,163,0.2)', bg: 'rgba(112,255,163,0.07)', text: '#dfffea' }

  return (
    <Box
      sx={{
        px: 0.85,
        py: 0.6,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        border: `1px solid ${palette.border}`,
        background: palette.bg,
      }}
    >
      <Typography sx={{ color: palette.text, fontSize: '0.69rem', fontWeight: 700 }}>{title}</Typography>
      <Typography sx={{ color: palette.text, fontSize: '0.69rem' }}>{count}</Typography>
    </Box>
  )
}

const DiagnosticRow = ({
  title,
  subtitle,
  tone,
}: {
  title: string
  subtitle: string
  tone: 'error' | 'warning' | 'info'
}) => {
  const color =
    tone === 'error' ? '#ffd6d6' : tone === 'warning' ? '#fff1b8' : 'rgba(215,248,255,0.86)'

  return (
    <Box sx={{ p: 0.72, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}>
      <Typography sx={{ color, fontSize: '0.69rem', lineHeight: 1.45, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        {title}
      </Typography>
      <Typography sx={{ mt: 0.3, color: 'rgba(190,255,214,0.62)', fontSize: '0.64rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        {subtitle}
      </Typography>
    </Box>
  )
}

export const LocalhostAiAssistant = () => {
  const { t } = useTranslation()
  const [runtimeDiagnostics, setRuntimeDiagnostics] = useState<DiagnosticListItem[]>([])
  const [consoleDiagnostics, setConsoleDiagnostics] = useState<DiagnosticListItem[]>([])
  const [projectDiagnostics, setProjectDiagnostics] = useState<ProjectDiagnosticsPayload | null>(null)
  const [isFetchingProjectDiagnostics, setIsFetchingProjectDiagnostics] = useState(false)
  const [seeAllTargets, setSeeAllTargets] = useState<SeeAllTarget[]>([])
  const [isExpanded, setIsExpanded] = useState(false)

  const refreshProjectDiagnostics = useCallback(async () => {
    setIsFetchingProjectDiagnostics(true)

    try {
      const response = await fetch(`${LOCALHOST_DIAGNOSTICS_ENDPOINT}?ts=${Date.now()}`, {
        cache: 'no-store',
      })
      const payload = (await response.json()) as ProjectDiagnosticsPayload
      setProjectDiagnostics(payload)
    } catch (error) {
      setProjectDiagnostics({
        generatedAt: Date.now(),
        status: 'failed',
        counts: { total: 0, errors: 0, warnings: 0 },
        insights: [error instanceof Error ? error.message : t('devAssistant.status.projectDiagnosticsFailed')],
        entries: [],
      })
    } finally {
      setIsFetchingProjectDiagnostics(false)
    }
  }, [t])

  useEffect(() => {
    if (!isLocalDebugMode()) {
      return
    }

    const pushRuntimeDiagnostic = (detail: LocalDebugEventDetail, fallbackSource: string) => {
      const message = normalizeMessage(detail.message || '')
      if (!message) {
        return
      }

      const source = detail.source?.trim() || fallbackSource
      const id = createDiagnosticId(message, source)

      setRuntimeDiagnostics((current) => {
        const nextItem: DiagnosticListItem = {
          id,
          message,
          source,
          severity: detail.severity ?? 'error',
          timestamp: detail.timestamp ?? Date.now(),
        }

        return [nextItem, ...current.filter((item) => item.id !== id)].slice(0, MAX_RUNTIME_DIAGNOSTICS)
      })
    }

    const pushConsoleDiagnostic = (level: 'warn' | 'error', args: unknown[]) => {
      const message = normalizeMessage(stringifyConsoleArgs(args))
      if (!message) {
        return
      }

      const source = `console.${level}`
      const id = createDiagnosticId(message, source)

      setConsoleDiagnostics((current) => {
        const nextItem: DiagnosticListItem = {
          id,
          message,
          source,
          severity: level === 'error' ? 'error' : 'warning',
          timestamp: Date.now(),
        }

        return [nextItem, ...current.filter((item) => item.id !== id)].slice(0, MAX_CONSOLE_DIAGNOSTICS)
      })
    }

    const handleWindowError = (event: ErrorEvent) => {
      pushRuntimeDiagnostic(
        {
          message: event.error?.message || event.message || t('devAssistant.labels.unknownError'),
          stack: event.error?.stack ?? null,
          source: 'window.error',
          severity: 'error',
        },
        'window.error',
      )
    }

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason
      const message =
        reason instanceof Error
          ? reason.message
          : typeof reason === 'string'
            ? reason
            : t('devAssistant.labels.unhandledPromise')

      pushRuntimeDiagnostic(
        {
          message,
          source: 'unhandledrejection',
          severity: 'error',
        },
        'unhandledrejection',
      )
    }

    const handleCustomDebugEvent = (event: Event) => {
      const customEvent = event as CustomEvent<LocalDebugEventDetail>
      pushRuntimeDiagnostic(customEvent.detail, customEvent.detail.source ?? 'app')
    }

    const originalConsoleError = console.error
    const originalConsoleWarn = console.warn

    console.error = (...args: unknown[]) => {
      pushConsoleDiagnostic('error', args)
      originalConsoleError(...args)
    }

    console.warn = (...args: unknown[]) => {
      pushConsoleDiagnostic('warn', args)
      originalConsoleWarn(...args)
    }

    window.addEventListener('error', handleWindowError)
    window.addEventListener('unhandledrejection', handleUnhandledRejection)
    window.addEventListener(LOCAL_DEBUG_EVENT_NAME, handleCustomDebugEvent as EventListener)

    return () => {
      console.error = originalConsoleError
      console.warn = originalConsoleWarn
      window.removeEventListener('error', handleWindowError)
      window.removeEventListener('unhandledrejection', handleUnhandledRejection)
      window.removeEventListener(LOCAL_DEBUG_EVENT_NAME, handleCustomDebugEvent as EventListener)
    }
  }, [t])

  useEffect(() => {
    if (!isLocalDebugMode()) {
      return
    }

    const syncTargets = () => {
      setSeeAllTargets(collectSeeAllTargets(t('search.seeAll'), t('devAssistant.labels.seeAllFallback')))
    }

    syncTargets()
    const intervalId = window.setInterval(syncTargets, 1500)
    window.addEventListener('click', syncTargets, true)

    return () => {
      window.clearInterval(intervalId)
      window.removeEventListener('click', syncTargets, true)
    }
  }, [t])

  useEffect(() => {
    if (!isLocalDebugMode()) {
      return
    }

    let isCancelled = false

    const guardedRefresh = async () => {
      if (isCancelled) {
        return
      }

      await refreshProjectDiagnostics()
    }

    void guardedRefresh()
    const intervalId = window.setInterval(() => {
      void guardedRefresh()
    }, 4000)
    const handleVisibilityRefresh = () => {
      if (document.visibilityState === 'visible') {
        void guardedRefresh()
      }
    }
    window.addEventListener('focus', handleVisibilityRefresh)
    document.addEventListener('visibilitychange', handleVisibilityRefresh)

    return () => {
      isCancelled = true
      window.clearInterval(intervalId)
      window.removeEventListener('focus', handleVisibilityRefresh)
      document.removeEventListener('visibilitychange', handleVisibilityRefresh)
    }
  }, [refreshProjectDiagnostics])

  useEffect(() => {
    if (!isLocalDebugMode() || !import.meta.hot) {
      return
    }

    const handleAfterUpdate = () => {
      setRuntimeDiagnostics([])
      setConsoleDiagnostics([])
      void refreshProjectDiagnostics()
    }

    import.meta.hot.on('vite:afterUpdate', handleAfterUpdate)

    return () => {
      import.meta.hot?.off('vite:afterUpdate', handleAfterUpdate)
    }
  }, [refreshProjectDiagnostics])

  const lintErrors = useMemo(
    () => (projectDiagnostics?.entries ?? []).filter((entry) => entry.source === 'eslint' && entry.severity === 'error'),
    [projectDiagnostics],
  )
  const lintWarnings = useMemo(
    () => (projectDiagnostics?.entries ?? []).filter((entry) => entry.source === 'eslint' && entry.severity === 'warning'),
    [projectDiagnostics],
  )
  const tsErrors = useMemo(
    () => (projectDiagnostics?.entries ?? []).filter((entry) => entry.source === 'typescript'),
    [projectDiagnostics],
  )
  const hasAnyIssues =
    consoleDiagnostics.length > 0 ||
    runtimeDiagnostics.length > 0 ||
    (projectDiagnostics?.counts.total ?? 0) > 0 ||
    projectDiagnostics?.status === 'failed'

  const topRuntimeDiagnostic = runtimeDiagnostics[0]
  const consoleVisible = isExpanded ? consoleDiagnostics : consoleDiagnostics.slice(0, 6)
  const runtimeVisible = isExpanded ? runtimeDiagnostics : runtimeDiagnostics.slice(0, 4)
  const lintErrorsVisible = isExpanded ? lintErrors : lintErrors.slice(0, MAX_SECTION_ITEMS)
  const lintWarningsVisible = isExpanded ? lintWarnings : lintWarnings.slice(0, MAX_SECTION_ITEMS)
  const tsErrorsVisible = isExpanded ? tsErrors : tsErrors.slice(0, MAX_SECTION_ITEMS)

  if (!isLocalDebugMode() || !hasAnyIssues) {
    return null
  }

  return (
    <Box
      sx={{
        position: 'fixed',
        left: 18,
        bottom: 18,
        zIndex: 1800,
        width: 'min(520px, calc(100vw - 36px))',
        fontFamily: '"IBM Plex Mono", "SFMono-Regular", Consolas, monospace',
      }}
    >
      <Box
        sx={{
          borderRadius: '18px',
          overflow: 'hidden',
          background: '#07110d',
          border: '1px solid rgba(132, 255, 185, 0.28)',
          boxShadow: '0 28px 70px rgba(0, 0, 0, 0.56), inset 0 0 0 1px rgba(0,255,153,0.04)',
        }}
      >
        <Box
          sx={{
            px: 1.35,
            py: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(132,255,185,0.16)',
            background: 'linear-gradient(90deg, rgba(12,27,20,0.98) 0%, rgba(7,17,13,0.98) 100%)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.9 }}>
            <TerminalRoundedIcon sx={{ color: '#84ffb9', fontSize: 18 }} />
            <Box>
              <Typography sx={{ color: '#e7fff2', fontWeight: 700, fontSize: '0.84rem' }}>
                {t('devAssistant.title')}
              </Typography>
              <Typography sx={{ color: 'rgba(132,255,185,0.7)', fontSize: '0.68rem' }}>
                {t('devAssistant.subtitle')}
              </Typography>
            </Box>
          </Box>
          <Typography sx={{ color: '#84ffb9', fontSize: '0.68rem' }}>
            {projectDiagnostics?.counts.total ?? 0} {t('devAssistant.labels.issues')}
          </Typography>
        </Box>

        <Box sx={{ px: 1.15, py: 1.05, display: 'grid', gap: 0.8 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
              gap: 0.55,
            }}
          >
            <SectionHeader title={t('devAssistant.counters.console')} count={consoleDiagnostics.length} tone="green" />
            <SectionHeader title={t('devAssistant.counters.runtime')} count={runtimeDiagnostics.length} tone="blue" />
            <SectionHeader title={t('devAssistant.counters.lintErrors')} count={lintErrors.length} tone="red" />
            <SectionHeader title={t('devAssistant.counters.lintWarnings')} count={lintWarnings.length} tone="yellow" />
            <SectionHeader title={t('devAssistant.counters.tsErrors')} count={tsErrors.length} tone="red" />
          </Box>

          {topRuntimeDiagnostic ? (
            <DiagnosticRow
              title={summarizeRuntimeDiagnostic(topRuntimeDiagnostic.message, t)}
              subtitle={`${topRuntimeDiagnostic.source}\n${topRuntimeDiagnostic.message}`}
              tone={topRuntimeDiagnostic.severity === 'error' ? 'error' : 'warning'}
            />
          ) : null}

          {projectDiagnostics?.insights?.length ? (
            <Box sx={{ display: 'grid', gap: 0.4 }}>
              <Typography sx={{ color: '#6de3ff', fontSize: '0.69rem', fontWeight: 700 }}>
                {t('devAssistant.projectInsights')}
              </Typography>
              {projectDiagnostics.insights.map((insight) => (
                <Typography
                  key={insight}
                  sx={{ color: 'rgba(214,249,255,0.86)', fontSize: '0.68rem', lineHeight: 1.4, whiteSpace: 'pre-wrap' }}
                >
                  {insight}
                </Typography>
              ))}
            </Box>
          ) : null}

          <Box sx={{ display: 'grid', gap: 0.55 }}>
            <Typography sx={{ color: '#84ffb9', fontSize: '0.72rem', fontWeight: 700 }}>
              {t('devAssistant.consoleSection')}
            </Typography>
            {consoleVisible.length > 0 ? (
              consoleVisible.map((entry) => (
                <DiagnosticRow
                  key={entry.id}
                  title={entry.message}
                  subtitle={entry.source}
                  tone={entry.severity === 'error' ? 'error' : 'warning'}
                />
              ))
            ) : (
              <Typography sx={{ color: 'rgba(223,255,234,0.8)', fontSize: '0.68rem' }}>
                {t('devAssistant.noConsoleIssues')}
              </Typography>
            )}
          </Box>

          <Box sx={{ display: 'grid', gap: 0.55 }}>
            <Typography sx={{ color: '#6de3ff', fontSize: '0.72rem', fontWeight: 700 }}>
              {t('devAssistant.runtimeSection')}
            </Typography>
            {runtimeVisible.length > 0 ? (
              runtimeVisible.map((entry) => (
                <DiagnosticRow
                  key={entry.id}
                  title={entry.message}
                  subtitle={entry.source}
                  tone={entry.severity === 'error' ? 'error' : 'warning'}
                />
              ))
            ) : (
              <Typography sx={{ color: 'rgba(223,255,234,0.8)', fontSize: '0.68rem' }}>
                {t('devAssistant.noIssues')}
              </Typography>
            )}
          </Box>

          <Box sx={{ display: 'grid', gap: 0.55 }}>
            <Typography sx={{ color: '#ffbdbd', fontSize: '0.72rem', fontWeight: 700 }}>
              {t('devAssistant.lintErrorsSection')}
            </Typography>
            {lintErrorsVisible.length > 0 ? (
              lintErrorsVisible.map((entry) => (
                <DiagnosticRow
                  key={entry.id}
                  title={`${entry.filePath}:${entry.line}:${entry.column}`}
                  subtitle={`${entry.ruleId ?? 'eslint'}\n${entry.message}`}
                  tone="error"
                />
              ))
            ) : (
              <Typography sx={{ color: 'rgba(223,255,234,0.8)', fontSize: '0.68rem' }}>
                {t('devAssistant.noLintErrors')}
              </Typography>
            )}
          </Box>

          <Box sx={{ display: 'grid', gap: 0.55 }}>
            <Typography sx={{ color: '#fff1b8', fontSize: '0.72rem', fontWeight: 700 }}>
              {t('devAssistant.lintWarningsSection')}
            </Typography>
            {lintWarningsVisible.length > 0 ? (
              lintWarningsVisible.map((entry) => (
                <DiagnosticRow
                  key={entry.id}
                  title={`${entry.filePath}:${entry.line}:${entry.column}`}
                  subtitle={`${entry.ruleId ?? 'eslint'}\n${entry.message}`}
                  tone="warning"
                />
              ))
            ) : (
              <Typography sx={{ color: 'rgba(223,255,234,0.8)', fontSize: '0.68rem' }}>
                {t('devAssistant.noLintWarnings')}
              </Typography>
            )}
          </Box>

          <Box sx={{ display: 'grid', gap: 0.55 }}>
            <Typography sx={{ color: '#ffbdbd', fontSize: '0.72rem', fontWeight: 700 }}>
              {t('devAssistant.tsErrorsSection')}
            </Typography>
            {tsErrorsVisible.length > 0 ? (
              tsErrorsVisible.map((entry) => (
                <DiagnosticRow
                  key={entry.id}
                  title={`${entry.filePath}:${entry.line}:${entry.column}`}
                  subtitle={`${entry.code ?? 'typescript'}\n${entry.message}`}
                  tone="error"
                />
              ))
            ) : (
              <Typography sx={{ color: 'rgba(223,255,234,0.8)', fontSize: '0.68rem' }}>
                {isFetchingProjectDiagnostics ? t('devAssistant.loadingProject') : t('devAssistant.noProjectIssues')}
              </Typography>
            )}
          </Box>

          <Box sx={{ display: 'grid', gap: 0.55 }}>
            <Typography sx={{ color: '#84ffb9', fontSize: '0.72rem', fontWeight: 700 }}>
              {t('devAssistant.seeAllTitle')}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {seeAllTargets.length > 0 ? (
                seeAllTargets.map((target) => (
                  <Box
                    key={target.id}
                    component="button"
                    onClick={target.click}
                    sx={{
                      appearance: 'none',
                      border: '1px solid rgba(109,227,255,0.22)',
                      background: 'rgba(109,227,255,0.08)',
                      color: '#defcff',
                      px: 0.82,
                      py: 0.52,
                      fontSize: '0.66rem',
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.42,
                    }}
                  >
                    {target.label}
                    <OpenInNewRoundedIcon sx={{ fontSize: 12 }} />
                  </Box>
                ))
              ) : (
                <Typography sx={{ color: 'rgba(223,255,234,0.8)', fontSize: '0.68rem' }}>
                  {t('devAssistant.noSeeAll')}
                </Typography>
              )}
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 0.55, flexWrap: 'wrap' }}>
            <Box
              component="button"
              onClick={() => {
                setIsExpanded((current) => !current)
              }}
              sx={{
                appearance: 'none',
                border: '1px solid rgba(132,255,185,0.22)',
                background: 'rgba(132,255,185,0.08)',
                color: '#e7fff2',
                px: 0.9,
                py: 0.58,
                fontSize: '0.67rem',
                fontFamily: 'inherit',
                cursor: 'pointer',
              }}
            >
              {isExpanded ? t('devAssistant.collapse') : t('devAssistant.expand')}
            </Box>

            <Box
              component="button"
              onClick={async () => {
                await refreshProjectDiagnostics()
              }}
              sx={{
                appearance: 'none',
                border: '1px solid rgba(109,227,255,0.22)',
                background: 'rgba(109,227,255,0.08)',
                color: '#defcff',
                px: 0.9,
                py: 0.58,
                fontSize: '0.67rem',
                fontFamily: 'inherit',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.42,
              }}
            >
              <RefreshRoundedIcon sx={{ fontSize: 12 }} />
              {t('devAssistant.refresh')}
            </Box>

            <Box
              component="button"
              onClick={() => {
                setRuntimeDiagnostics([])
                setConsoleDiagnostics([])
              }}
              sx={{
                appearance: 'none',
                border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.04)',
                color: 'rgba(255,255,255,0.84)',
                px: 0.9,
                py: 0.58,
                fontSize: '0.67rem',
                fontFamily: 'inherit',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.42,
              }}
            >
              <AutoFixHighRoundedIcon sx={{ fontSize: 12 }} />
              {t('devAssistant.clear')}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
