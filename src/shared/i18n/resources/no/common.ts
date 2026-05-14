import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const noCommon = createLocaleCommon({
  auth: { title: 'Logg inn', continueWithGoogle: 'Fortsett med Google', logout: 'Logg ut' },
  home: { catalogEyebrow: 'Valgt for i dag', pendingDescription: 'Titler du allerede følger, men ennå ikke har sett eller spilt, blir her til du er ferdig med dem.' },
  audio: { mute: 'Slå av lyd', unmute: 'Slå på lyd' },
  language: { change: 'Bytt språk' },
  nav: { menu: 'Navigasjon', items: { wishlist: 'Min Wishlist', favourites: 'Min Following', favouriteActors: 'Fulgte skuespillere', friendsPicks: 'Venners valg', calendar: 'Kalender' } },
  search: { eyebrow: 'Søk overalt', placeholder: 'Søk titler', submit: 'Søk', seeAll: 'Se alle', emptyTitle: 'Ingen treff' },
  details: { about: 'Om denne tittelen', quickFacts: 'Hurtigfakta', cast: 'Rolleliste', caution: 'Advarsel', back: 'Tilbake', navigation: { openSeason: 'Åpne sesong', openSeries: 'Åpne serie' } },
  wishlist: { title: 'Din wishlist for serier, filmer og spill.' },
  notifications: { title: 'Varsler' },
  profile: { title: 'Profil' },
  actor: { filmography: 'Filmografi' },
})
