import { createRouter } from '@tanstack/react-router'

import { RouterErrorFallback } from '@/app/router/RouterErrorFallback'
import { routeTree } from '@/app/router/routes'

export const router = createRouter({
  routeTree,
  defaultErrorComponent: RouterErrorFallback,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
