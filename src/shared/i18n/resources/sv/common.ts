import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const svCommon = createLocaleCommon({
  auth: { title: 'Logga in', continueWithGoogle: 'Fortsätt med Google', logout: 'Logga ut' },
  home: { catalogEyebrow: 'Valt för idag', pendingDescription: 'Titlar som du redan följer men ännu inte har sett eller spelat stannar här tills du har klarat dem.' },
  audio: { mute: 'Stäng av ljud', unmute: 'Slå på ljud' },
  language: { change: 'Byt språk' },
  nav: { menu: 'Navigering', items: { wishlist: 'Min Wishlist', favourites: 'Min Following', favouriteActors: 'Följda skådespelare', friendsPicks: 'Vänners val', calendar: 'Kalender' } },
  search: { eyebrow: 'Sök överallt', placeholder: 'Sök titlar', submit: 'Sök', seeAll: 'Visa alla', emptyTitle: 'Inga träffar' },
  details: { about: 'Om denna titel', quickFacts: 'Snabbfakta', cast: 'Rollista', caution: 'Varning', back: 'Tillbaka', navigation: { openSeason: 'Öppna säsong', openSeries: 'Öppna serie' } },
  wishlist: { title: 'Din wishlist för serier, filmer och spel.' },
  notifications: { title: 'Aviseringar' },
  profile: { title: 'Profil' },
  actor: { filmography: 'Filmografi' },
})
