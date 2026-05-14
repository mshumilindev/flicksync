import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const lvCommon = createLocaleCommon({
  auth: { title: 'Pierakstīties', continueWithGoogle: 'Turpināt ar Google', logout: 'Izrakstīties' },
  home: { catalogEyebrow: 'Izvēlēts šodienai', pendingDescription: 'Šeit paliek jau sekotie iznākušie nosaukumi, kurus vēl neesi noskatījies vai izspēlējis.' },
  audio: { mute: 'Izslēgt skaņu', unmute: 'Ieslēgt skaņu' },
  language: { change: 'Mainīt valodu' },
  nav: { menu: 'Navigācija', items: { wishlist: 'Mans Wishlist', favourites: 'Mans Following', favouriteActors: 'Sekotie aktieri', friendsPicks: 'Draugu izvēles', calendar: 'Kalendārs' } },
  search: { eyebrow: 'Meklēt visur', placeholder: 'Meklēt nosaukumus', submit: 'Meklēt', seeAll: 'Rādīt visu', emptyTitle: 'Nekas netika atrasts' },
  details: { about: 'Par šo nosaukumu', quickFacts: 'Ātrie fakti', cast: 'Aktieri', caution: 'Brīdinājums', back: 'Atpakaļ', navigation: { openSeason: 'Atvērt sezonu', openSeries: 'Atvērt seriālu' } },
  wishlist: { title: 'Tavs wishlist seriāliem, filmām un spēlēm.' },
  notifications: { title: 'Paziņojumi' },
  profile: { title: 'Profils' },
  actor: { filmography: 'Filmogrāfija' },
})
