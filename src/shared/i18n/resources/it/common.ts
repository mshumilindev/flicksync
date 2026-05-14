import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const itCommon = createLocaleCommon({
  auth: { title: 'Accedi', continueWithGoogle: 'Continua con Google', logout: 'Esci' },
  home: { catalogEyebrow: 'Scelto per oggi', pendingDescription: 'I titoli che segui già, ma che non hai ancora visto o giocato, restano qui finché non li completi.' },
  audio: { mute: 'Disattiva audio', unmute: 'Attiva audio' },
  language: { change: 'Cambia lingua' },
  nav: { menu: 'Navigazione', items: { wishlist: 'La mia Wishlist', favourites: 'Il mio Following', favouriteActors: 'Attori seguiti', friendsPicks: 'Scelte degli amici', calendar: 'Calendario' } },
  search: { eyebrow: 'Cerca ovunque', placeholder: 'Cerca titoli', submit: 'Cerca', seeAll: 'Mostra tutto', emptyTitle: 'Nessun risultato' },
  details: { about: 'Su questo titolo', quickFacts: 'Dettagli rapidi', cast: 'Cast', caution: 'Avviso', back: 'Indietro', navigation: { openSeason: 'Apri stagione', openSeries: 'Apri serie' } },
  wishlist: { title: 'La tua wishlist di serie, film e giochi.' },
  notifications: { title: 'Notifiche' },
  profile: { title: 'Profilo' },
  actor: { filmography: 'Filmografia' },
})
