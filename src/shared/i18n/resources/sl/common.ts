import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const slCommon = createLocaleCommon({
  auth: { title: 'Prijava', continueWithGoogle: 'Nadaljuj z Googlom', logout: 'Odjava' },
  home: { catalogEyebrow: 'Izbrano za danes', pendingDescription: 'Tukaj ostanejo izdani naslovi, ki jim že slediš, pa jih še nisi pogledal ali odigral.' },
  audio: { mute: 'Izklopi zvok', unmute: 'Vklopi zvok' },
  language: { change: 'Spremeni jezik' },
  nav: { menu: 'Navigacija', items: { wishlist: 'Moj Wishlist', favourites: 'Moj Following', favouriteActors: 'Spremljani igralci', friendsPicks: 'Izbori prijateljev', calendar: 'Koledar' } },
  search: { eyebrow: 'Išči povsod', placeholder: 'Išči naslove', submit: 'Išči', seeAll: 'Prikaži vse', emptyTitle: 'Ni zadetkov' },
  details: { about: 'O tem naslovu', quickFacts: 'Hitri podatki', cast: 'Zasedba', caution: 'Opozorilo', back: 'Nazaj', navigation: { openSeason: 'Odpri sezono', openSeries: 'Odpri serijo' } },
  wishlist: { title: 'Tvoj wishlist za serije, filme in igre.' },
  notifications: { title: 'Obvestila' },
  profile: { title: 'Profil' },
  actor: { filmography: 'Filmografija' },
})
