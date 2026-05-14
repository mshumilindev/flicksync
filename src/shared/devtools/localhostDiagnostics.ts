export type LocalDebugEventDetail = {
  message: string
  source?: string | null
  stack?: string | null
  severity?: 'error' | 'warning'
  timestamp?: number
}

export type ProjectDiagnosticEntry = {
  id: string
  source: 'eslint' | 'typescript'
  severity: 'error' | 'warning'
  filePath: string
  line: number
  column: number
  ruleId?: string | null
  code?: string | null
  message: string
}

export type ProjectDiagnosticsPayload = {
  generatedAt: number
  status: 'ok' | 'issues' | 'failed'
  counts: {
    total: number
    errors: number
    warnings: number
  }
  insights: string[]
  entries: ProjectDiagnosticEntry[]
}

export const LOCAL_DEBUG_EVENT_NAME = 'flicksync:local-debug'
export const LOCALHOST_DIAGNOSTICS_ENDPOINT = '/__flicksync/dev-diagnostics'

export const isLocalDebugMode = () => {
  if (typeof window === 'undefined') {
    return false
  }

  const hostname = window.location.hostname
  return import.meta.env.DEV || hostname === 'localhost' || hostname === '127.0.0.1'
}

export const emitLocalDebugEvent = (detail: LocalDebugEventDetail) => {
  if (!isLocalDebugMode() || typeof window === 'undefined') {
    return
  }

  window.dispatchEvent(
    new CustomEvent<LocalDebugEventDetail>(LOCAL_DEBUG_EVENT_NAME, {
      detail: {
        severity: 'error',
        timestamp: Date.now(),
        ...detail,
      },
    }),
  )
}
