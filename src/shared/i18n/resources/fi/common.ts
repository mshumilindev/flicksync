import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const fiCommon = createLocaleCommon({
  auth: { title: 'Kirjaudu sisään', continueWithGoogle: 'Jatka Googlen kanssa', logout: 'Kirjaudu ulos' },
  home: { catalogEyebrow: 'Valittu tälle päivälle', pendingDescription: 'Täällä ovat jo seuraamasi julkaistut nimet, joita et ole vielä katsonut tai pelannut loppuun.' },
  audio: { mute: 'Mykistä', unmute: 'Palauta ääni' },
  language: { change: 'Vaihda kieli' },
  nav: { menu: 'Navigointi', items: { wishlist: 'Wishlistini', favourites: 'Seuraamani', favouriteActors: 'Seuratut näyttelijät', friendsPicks: 'Ystävien valinnat', calendar: 'Kalenteri' } },
  search: { eyebrow: 'Hae kaikkialta', placeholder: 'Hae nimiä', submit: 'Hae', seeAll: 'Näytä kaikki', emptyTitle: 'Ei osumia' },
  details: { about: 'Tietoa tästä nimestä', quickFacts: 'Pikatiedot', cast: 'Näyttelijät', caution: 'Varoitus', back: 'Takaisin', navigation: { openSeason: 'Avaa kausi', openSeries: 'Avaa sarja' } },
  wishlist: { title: 'Wishlistisi sarjoille, elokuville ja peleille.' },
  notifications: { title: 'Ilmoitukset' },
  profile: { title: 'Profiili' },
  actor: { filmography: 'Filmografia' },
})
