import { RouterProvider } from '@tanstack/react-router'

import { router } from '@/app/router/router'

export const AppRouter = () => {
  return <RouterProvider router={router} />
}