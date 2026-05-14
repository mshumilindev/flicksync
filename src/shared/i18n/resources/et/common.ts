import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const etCommon = createLocaleCommon({
  auth: { title: 'Logi sisse', continueWithGoogle: 'Jätka Google’iga', logout: 'Logi välja' },
  home: { catalogEyebrow: 'Valitud tänaseks', pendingDescription: 'Siia jäävad juba jälgitavad avaldatud pealkirjad, mida sa pole veel vaadanud või mänginud.' },
  audio: { mute: 'Vaigista', unmute: 'Lülita heli sisse' },
  language: { change: 'Muuda keelt' },
  nav: { menu: 'Navigeerimine', items: { wishlist: 'Minu Wishlist', favourites: 'Minu Following', favouriteActors: 'Jälgitavad näitlejad', friendsPicks: 'Sõprade valikud', calendar: 'Kalender' } },
  search: { eyebrow: 'Otsi kõikjalt', placeholder: 'Otsi pealkirju', submit: 'Otsi', seeAll: 'Vaata kõiki', emptyTitle: 'Tulemusi ei leitud' },
  details: { about: 'Selle pealkirja kohta', quickFacts: 'Kiirfaktid', cast: 'Näitlejad', caution: 'Hoiatus', back: 'Tagasi', navigation: { openSeason: 'Ava hooaeg', openSeries: 'Ava sari' } },
  wishlist: { title: 'Sinu wishlist sarjadele, filmidele ja mängudele.' },
  notifications: { title: 'Teavitused' },
  profile: { title: 'Profiil' },
  actor: { filmography: 'Filmograafia' },
})
