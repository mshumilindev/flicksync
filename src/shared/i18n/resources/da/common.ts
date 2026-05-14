import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const daCommon = createLocaleCommon({
  auth: { title: 'Log ind', continueWithGoogle: 'Fortsæt med Google', logout: 'Log ud' },
  home: { catalogEyebrow: 'Valgt til i dag', pendingDescription: 'Titler, du allerede følger, men endnu ikke har set eller spillet, bliver her, indtil du er færdig med dem.' },
  audio: { mute: 'Slå lyd fra', unmute: 'Slå lyd til' },
  language: { change: 'Skift sprog' },
  nav: { menu: 'Navigation', items: { wishlist: 'Min Wishlist', favourites: 'Mit Following', favouriteActors: 'Fulgte skuespillere', friendsPicks: 'Venners valg', calendar: 'Kalender' } },
  search: { eyebrow: 'Søg overalt', placeholder: 'Søg titler', submit: 'Søg', seeAll: 'Se alle', emptyTitle: 'Ingen resultater' },
  details: { about: 'Om denne titel', quickFacts: 'Hurtige fakta', cast: 'Medvirkende', caution: 'Advarsel', back: 'Tilbage', navigation: { openSeason: 'Åbn sæson', openSeries: 'Åbn serie' } },
  wishlist: { title: 'Din wishlist for serier, film og spil.' },
  notifications: { title: 'Notifikationer' },
  profile: { title: 'Profil' },
  actor: { filmography: 'Filmografi' },
})
