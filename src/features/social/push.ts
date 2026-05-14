import { addDoc, collection, getDocs, query, serverTimestamp, where } from 'firebase/firestore'

import { db } from '@/lib/firebase/firebase'

const urlBase64ToUint8Array = (base64String: string) => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)

  return Uint8Array.from([...rawData].map((value) => value.charCodeAt(0)))
}

export const ensurePushSubscription = async (uid: string) => {
  const vapidPublicKey = import.meta.env.VITE_WEB_PUSH_PUBLIC_KEY?.trim()

  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !vapidPublicKey) {
    return
  }

  const permission = await Notification.requestPermission()

  if (permission !== 'granted') {
    return
  }

  const registration = await navigator.serviceWorker.register('/sw.js')
  const existing = await registration.pushManager.getSubscription()
  const subscription =
    existing ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    }))

  const subscriptionsRef = collection(db, 'profiles', uid, 'pushSubscriptions')
  const existingDocs = await getDocs(
    query(subscriptionsRef, where('endpoint', '==', subscription.endpoint)),
  )

  if (!existingDocs.empty) {
    return
  }

  await addDoc(subscriptionsRef, {
    endpoint: subscription.endpoint,
    keys: subscription.toJSON().keys ?? null,
    createdAt: serverTimestamp(),
  })
}
