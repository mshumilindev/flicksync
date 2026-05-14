import {
  browserLocalPersistence,
  getRedirectResult,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth'

import { auth, googleProvider } from '@/lib/firebase/firebase'
import { syncUserProfile } from '@/features/auth/syncUserProfile'

export class AuthEnvironmentError extends Error {
  constructor(message: string, readonly code: 'embedded_browser' | 'storage_unavailable') {
    super(message)
    this.name = 'AuthEnvironmentError'
  }
}

const canUseSessionStorage = () => {
  if (typeof window === 'undefined') {
    return false
  }

  try {
    const key = '__flicksync_auth_probe__'
    window.sessionStorage.setItem(key, '1')
    window.sessionStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

const isEmbeddedBrowser = () => {
  if (typeof navigator === 'undefined') {
    return false
  }

  const userAgent = navigator.userAgent || ''
  const isIos = /iPhone|iPad|iPod/i.test(userAgent)
  const isSafari = /Safari/i.test(userAgent) && !/CriOS|FxiOS|EdgiOS/i.test(userAgent)
  const hasEmbeddedMarkers =
    /FBAN|FBAV|Instagram|Line|MicroMessenger|Twitter|Telegram|wv|WebView/i.test(userAgent)

  if (hasEmbeddedMarkers) {
    return true
  }

  return isIos && !isSafari
}

const shouldPreferRedirectSignIn = () => {
  if (typeof navigator === 'undefined') {
    return false
  }

  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')
}

export const signInWithGoogle = async () => {
  await setPersistence(auth, browserLocalPersistence)

  if (!canUseSessionStorage()) {
    throw new AuthEnvironmentError(
      'This browser blocks the temporary auth state needed for Google sign-in.',
      'storage_unavailable',
    )
  }

  if (isEmbeddedBrowser()) {
    throw new AuthEnvironmentError(
      'Google sign-in is not supported inside this embedded browser.',
      'embedded_browser',
    )
  }

  if (shouldPreferRedirectSignIn()) {
    await signInWithRedirect(auth, googleProvider)
    return null
  }

  try {
    const credential = await signInWithPopup(auth, googleProvider)
    await syncUserProfile(credential.user)

    return credential
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    const code =
      typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : ''

    if (code === 'auth/popup-blocked' || code === 'auth/cancelled-popup-request') {
      await signInWithRedirect(auth, googleProvider)
      return null
    }

    if (message.includes('missing initial state') || message.includes('sessionStorage')) {
      throw new AuthEnvironmentError(
        'This browser environment cannot complete the Google auth redirect safely.',
        'storage_unavailable',
      )
    }

    throw error
  }
}

export const completeGoogleRedirectSignIn = async () => {
  const credential = await getRedirectResult(auth)

  if (credential?.user) {
    await syncUserProfile(credential.user)
  }

  return credential
}

export const signOutUser = async () => {
  await signOut(auth)
}
