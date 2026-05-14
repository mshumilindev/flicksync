import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { useAuthStore } from '@/lib/store/authStore'
import { useLibraryStore } from '@/lib/store/libraryStore'

const QUERY_PREFIXES_TO_REFRESH = [
  'home',
  'media',
  'media-shell',
  'media-enhancements',
  'season',
  'person',
  'search',
  'calendar',
  'explore',
  'library',
  'social',
] as const

export const LanguageContentSync = () => {
  const queryClient = useQueryClient()
  const { i18n } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const previousLanguageRef = useRef<string | null>(null)

  useEffect(() => {
    const nextLanguage = i18n.resolvedLanguage || i18n.language || 'en'
    const previousLanguage = previousLanguageRef.current

    previousLanguageRef.current = nextLanguage

    if (!previousLanguage || previousLanguage === nextLanguage) {
      return
    }

    if (user?.uid) {
      useLibraryStore.getState().clearLibrary(user.uid)
    }

    void Promise.all(
      QUERY_PREFIXES_TO_REFRESH.map((prefix) =>
        queryClient.invalidateQueries({
          predicate: (query) => Array.isArray(query.queryKey) && query.queryKey[0] === prefix,
          refetchType: 'all',
        }),
      ),
    )
  }, [i18n.language, i18n.resolvedLanguage, queryClient, user?.uid])

  return null
}
