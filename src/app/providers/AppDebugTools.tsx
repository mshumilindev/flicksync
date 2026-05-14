import { lazy, Suspense } from 'react'

import { isLocalDebugMode } from '@/shared/devtools/localhostDiagnostics'

const LocalhostAiAssistant = lazy(async () => {
  const module = await import('@/shared/devtools/LocalhostAiAssistant')
  return { default: module.LocalhostAiAssistant }
})

export const AppDebugTools = () => {
  if (!isLocalDebugMode()) {
    return null
  }

  return (
    <Suspense fallback={null}>
      <LocalhostAiAssistant />
    </Suspense>
  )
}
