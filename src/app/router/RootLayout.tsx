import { Outlet } from '@tanstack/react-router'
import { Suspense, lazy, useEffect, useRef } from 'react'

import { syncReleasedWishlistItems } from '@/features/library/api'
import { useFavouriteActorsQuery } from '@/features/actors/queries'
import { useUserLibraryQuery } from '@/features/library/queries'
import { useUserProfileQuery } from '@/features/social/queries'
import { ensurePushSubscription } from '@/features/social/push'
import { useAuthStore } from '@/lib/store/authStore'
import { queryClient } from '@/lib/query/queryClient'
import { useLibraryStore } from '@/lib/store/libraryStore'

const TopRightControls = lazy(async () => {
  const module = await import('@/shared/ui/controls/TopRightControls')
  return { default: module.TopRightControls }
})

export const RootLayout = () => {
  const user = useAuthStore((state) => state.user)
  const libraryQuery = useUserLibraryQuery(user?.uid ?? null)
  useUserProfileQuery(user?.uid ?? null)
  useFavouriteActorsQuery(user?.uid ?? null)
  const libraryData = libraryQuery.data
  const hasSyncedWishlistRef = useRef<string | null>(null)

  useEffect(() => {
    if (!user?.uid) {
      return
    }

    void ensurePushSubscription(user.uid)
  }, [user?.uid])

  useEffect(() => {
    if (!user?.uid || !libraryData) {
      return
    }

    if (hasSyncedWishlistRef.current === user.uid) {
      return
    }

    hasSyncedWishlistRef.current = user.uid
    void syncReleasedWishlistItems(user.uid, libraryData).then((promoted) => {
      if (promoted.length === 0) {
        return
      }

      const currentLibrary = queryClient.getQueryData<typeof libraryData>(['library', user.uid]) ?? libraryData
      const promotedMap = new Map(promoted.map((item) => [item.id, item]))
      const nextLibrary = currentLibrary.map((item) => promotedMap.get(item.id) ?? item)

      queryClient.setQueryData(['library', user.uid], nextLibrary)
      useLibraryStore.getState().setLibrary(user.uid, nextLibrary)
      void queryClient.invalidateQueries({ queryKey: ['social', 'notifications', user.uid] })
    })
  }, [libraryData, user?.uid])

  return (
    <>
      <Suspense fallback={null}>
        <TopRightControls />
      </Suspense>
      <Outlet />
    </>
  )
}
