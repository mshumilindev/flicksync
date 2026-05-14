self.addEventListener('push', (event) => {
  if (!event.data) {
    return
  }

  const payload = event.data.json()
  const title = payload.title ?? 'FlickSync'
  const options = {
    body: payload.body ?? '',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    data: {
      href: payload.href ?? '/',
    },
  }

  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const href = event.notification.data?.href ?? '/'

  event.waitUntil(self.clients.openWindow(href))
})
