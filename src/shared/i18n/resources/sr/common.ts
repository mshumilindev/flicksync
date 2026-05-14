import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const srCommon = createLocaleCommon({
  auth: { title: 'Prijava', continueWithGoogle: 'Nastavi uz Google', logout: 'Odjava' },
  home: { catalogEyebrow: 'Izabrano za danas', pendingDescription: 'Ovde ostaju objavljeni naslovi koje već pratiš, ali ih još nisi pogledao ili odigrao.' },
  audio: { mute: 'Isključi zvuk', unmute: 'Uključi zvuk' },
  language: { change: 'Promeni jezik' },
  nav: { menu: 'Navigacija', items: { wishlist: 'Moj Wishlist', favourites: 'Moj Following', favouriteActors: 'Praćeni glumci', friendsPicks: 'Izbori prijatelja', calendar: 'Kalendar' } },
  search: { eyebrow: 'Pretraži sve', placeholder: 'Pretraži naslove', submit: 'Pretraži', seeAll: 'Prikaži sve', emptyTitle: 'Ništa nije pronađeno' },
  details: { about: 'O ovom naslovu', quickFacts: 'Brze činjenice', cast: 'Glumačka postava', caution: 'Upozorenje', back: 'Nazad', navigation: { openSeason: 'Otvori sezonu', openSeries: 'Otvori seriju' } },
  wishlist: { title: 'Tvoj wishlist za serije, filmove i igre.' },
  notifications: { title: 'Obaveštenja' },
  profile: { title: 'Profil' },
  actor: { filmography: 'Filmografija' },
})
