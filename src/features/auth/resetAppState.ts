import { signOutUser } from '@/features/auth/api'

const clearAllClientStorage = async () => {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.clear()
  } catch {
    // ignore storage access issues during recovery
  }

  try {
    window.sessionStorage.clear()
  } catch {
    // ignore storage access issues during recovery
  }

  if (typeof indexedDB === 'undefined' || typeof indexedDB.databases !== 'function') {
    return
  }

  try {
    const databases = await indexedDB.databases()
    await Promise.all(
      databases
        .map((database) => database.name)
        .filter((name): name is string => Boolean(name))
        .map(
          (name) =>
            new Promise<void>((resolve) => {
              const request = indexedDB.deleteDatabase(name)
              request.onsuccess = () => resolve()
              request.onerror = () => resolve()
              request.onblocked = () => resolve()
            }),
        ),
    )
  } catch {
    // ignore IndexedDB cleanup issues during recovery
  }
}

export const resetAppState = async () => {
  try {
    await signOutUser()
  } catch {
    // keep going even if logout fails
  }

  await clearAllClientStorage()

  if (typeof window !== 'undefined') {
    window.location.assign('/auth')
  }
}
