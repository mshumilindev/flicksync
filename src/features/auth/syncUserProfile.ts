import type { User } from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'

import { db } from '@/lib/firebase/firebase'
import { resolveBrowserLanguage } from '@/shared/i18n/locales'

export const syncUserProfile = async (user: User) => {
  const displayName = user.displayName ?? 'Unknown user'
  const profileRef = doc(db, 'profiles', user.uid)
  const existingProfile = await getDoc(profileRef)
  const preferredLanguage = existingProfile.exists()
    ? existingProfile.data().preferredLanguage ?? null
    : resolveBrowserLanguage()
  const soundtrackMuted = existingProfile.exists()
    ? existingProfile.data().soundtrackMuted ?? null
    : false

  await setDoc(
    profileRef,
    {
      uid: user.uid,
      displayName,
      searchableName: displayName.toLowerCase(),
      email: user.email ?? null,
      photoURL: user.photoURL ?? null,
      preferredLanguage,
      soundtrackMuted,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}
