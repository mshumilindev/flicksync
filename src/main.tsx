import React from 'react'
import ReactDOM from 'react-dom/client'

import '@/index.css'
import { AppDebugTools } from '@/app/providers/AppDebugTools'
import { AppProviders } from '@/app/providers/AppProviders'
import { AppRouter } from '@/app/router/AppRouter'
import FlickSyncBackground from '@/shared/ui/backgrounds/FlickSyncBackground'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <div className="app-shell">
      <FlickSyncBackground />

      <div className="app-shell__content">
        <AppProviders>
          <AppRouter />
          <AppDebugTools />
        </AppProviders>
      </div>
    </div>
  </React.StrictMode>,
)
