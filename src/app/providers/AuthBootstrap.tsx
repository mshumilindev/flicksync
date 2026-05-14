import { useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'

import { completeGoogleRedirectSignIn } from '@/features/auth/api'
import { auth } from '@/lib/firebase/firebase'
import { useAuthStore } from '@/lib/store/authStore'

export const AuthBootstrap = () => {
  const setUser = useAuthStore((state) => state.setUser)
  const setIsAuthResolved = useAuthStore((state) => state.setIsAuthResolved)

  useEffect(() => {
    void completeGoogleRedirectSignIn().catch((error) => {
      console.error('Failed to complete Google redirect sign-in', error)
    })

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null)
        setIsAuthResolved(true)
        return
      }

      setUser({
        uid: firebaseUser.uid,
        displayName: firebaseUser.displayName,
        email: firebaseUser.email,
        photoURL: firebaseUser.photoURL,
      })
      setIsAuthResolved(true)
    })

    return unsubscribe
  }, [setIsAuthResolved, setUser])

  return null
}
