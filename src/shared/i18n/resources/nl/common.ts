import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const nlCommon = createLocaleCommon({
  auth: { title: 'Inloggen', continueWithGoogle: 'Doorgaan met Google', logout: 'Uitloggen' },
  home: { catalogEyebrow: 'Gekozen voor vandaag', pendingDescription: 'Titels die je al volgt maar nog niet hebt gekeken of gespeeld, blijven hier staan tot je ze afrondt.' },
  audio: { mute: 'Geluid uit', unmute: 'Geluid aan' },
  language: { change: 'Taal wijzigen' },
  nav: { menu: 'Navigatie', items: { wishlist: 'Mijn Wishlist', favourites: 'Mijn Following', favouriteActors: 'Gevolgde acteurs', friendsPicks: 'Keuzes van vrienden', calendar: 'Kalender' } },
  search: { eyebrow: 'Alles doorzoeken', placeholder: 'Zoek titels', submit: 'Zoeken', seeAll: 'Alles bekijken', emptyTitle: 'Niets gevonden' },
  details: { about: 'Over deze titel', quickFacts: 'Snelle feiten', cast: 'Cast', caution: 'Waarschuwing', back: 'Terug', navigation: { openSeason: 'Seizoen openen', openSeries: 'Serie openen' } },
  wishlist: { title: 'Jouw wishlist voor series, films en games.' },
  notifications: { title: 'Meldingen' },
  profile: { title: 'Profiel' },
  actor: { filmography: 'Filmografie' },
})
