const admin = require('firebase-admin')
const { onSchedule } = require('firebase-functions/v2/scheduler')
const webpush = require('web-push')

admin.initializeApp()

const db = admin.firestore()

const tmdbApiKey = process.env.TMDB_API_KEY
const rawgApiKey = process.env.RAWG_API_KEY
const webPushSubject = process.env.WEB_PUSH_SUBJECT
const webPushPublicKey = process.env.WEB_PUSH_PUBLIC_KEY
const webPushPrivateKey = process.env.WEB_PUSH_PRIVATE_KEY

if (webPushSubject && webPushPublicKey && webPushPrivateKey) {
  webpush.setVapidDetails(webPushSubject, webPushPublicKey, webPushPrivateKey)
}

const isReleased = (value) => {
  if (!value) {
    return true
  }

  return value <= new Date().toISOString().slice(0, 10)
}

const delay = (ms) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

const fetchReleasedState = async (item) => {
  if (item.releaseDate && isReleased(item.releaseDate)) {
    return {
      releaseDate: item.releaseDate,
      released: true,
      title: item.title,
    }
  }

  if (item.provider === 'tmdb') {
    if (!tmdbApiKey) {
      throw new Error('Missing TMDB_API_KEY secret')
    }

    const endpoint = item.mediaType === 'movie' ? 'movie' : 'tv'
    const response = await fetch(
      `https://api.themoviedb.org/3/${endpoint}/${item.sourceId}?api_key=${tmdbApiKey}&language=en-US`,
    )

    if (!response.ok) {
      throw new Error(`TMDB request failed with ${response.status}`)
    }

    const data = await response.json()
    const releaseDate =
      item.mediaType === 'movie' ? data.release_date ?? null : data.first_air_date ?? null

    return {
      releaseDate,
      released: isReleased(releaseDate),
      title: data.title ?? data.name ?? item.title,
    }
  }

  if (!rawgApiKey) {
    throw new Error('Missing RAWG_API_KEY secret')
  }

  const response = await fetch(`https://api.rawg.io/api/games/${item.sourceId}?key=${rawgApiKey}`)

  if (!response.ok) {
    throw new Error(`RAWG request failed with ${response.status}`)
  }

  const data = await response.json()

  return {
    releaseDate: data.released ?? null,
    released: isReleased(data.released ?? null),
    title: data.name ?? item.title,
  }
}

const pushToUser = async (uid, notification) => {
  const subscriptions = await db.collection('profiles').doc(uid).collection('pushSubscriptions').get()

  await Promise.all(
    subscriptions.docs.map(async (document) => {
      const subscription = document.data()

      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: subscription.keys,
          },
          JSON.stringify(notification),
        )
      } catch (error) {
        console.error('push_failed', error)
      }
    }),
  )
}

exports.syncWishlistReleases = onSchedule(
  {
    schedule: 'every day 09:00',
    timeZone: 'Europe/Warsaw',
    secrets: [],
  },
  async () => {
    const snapshot = await db.collectionGroup('library').where('isWishlisted', '==', true).get()
    let migratedCount = 0

    for (const document of snapshot.docs) {
      const item = document.data()
      const uid = document.ref.parent.parent?.id

      if (!uid) {
        continue
      }

      try {
        const state = await fetchReleasedState(item)

        if (!state.released) {
          continue
        }

        await document.ref.set(
          {
            isWishlisted: false,
            isFavourite: true,
            released: true,
            releaseDate: state.releaseDate,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          },
          { merge: true },
        )

        const href = `/title/${item.provider}/${item.mediaType}/${item.sourceId}`
        const notificationDoc = {
          type: 'release',
          title: 'Now available',
          body: `${state.title} just moved from your wishlist into favourites.`,
          href,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        }
        const pushPayload = {
          type: 'release',
          title: 'Now available',
          body: `${state.title} just moved from your wishlist into favourites.`,
          href,
          createdAt: new Date().toISOString(),
        }

        await db.collection('profiles').doc(uid).collection('notifications').add(notificationDoc)
        await pushToUser(uid, pushPayload)

        migratedCount += 1
        await delay(120)
      } catch (error) {
        console.error('wishlist_release_sync_failed', {
          uid,
          sourceId: item.sourceId,
          provider: item.provider,
          mediaType: item.mediaType,
          error: error instanceof Error ? error.message : String(error),
        })
      }
    }

    console.info('wishlist_release_sync_complete', {
      scanned: snapshot.size,
      migrated: migratedCount,
    })
  },
)
