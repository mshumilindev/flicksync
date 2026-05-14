import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const ltCommon = createLocaleCommon({
  auth: { title: 'Prisijungti', continueWithGoogle: 'Tęsti su Google', logout: 'Atsijungti' },
  home: { catalogEyebrow: 'Parinkta šiandienai', pendingDescription: 'Čia lieka jau sekami išleisti pavadinimai, kurių dar nespėjai pažiūrėti ar sužaisti.' },
  audio: { mute: 'Nutildyti', unmute: 'Įjungti garsą' },
  language: { change: 'Keisti kalbą' },
  nav: { menu: 'Navigacija', items: { wishlist: 'Mano Wishlist', favourites: 'Mano Following', favouriteActors: 'Sekami aktoriai', friendsPicks: 'Draugų pasirinkimai', calendar: 'Kalendorius' } },
  search: { eyebrow: 'Ieškoti visur', placeholder: 'Ieškoti pavadinimų', submit: 'Ieškoti', seeAll: 'Rodyti viską', emptyTitle: 'Nieko nerasta' },
  details: { about: 'Apie šį pavadinimą', quickFacts: 'Greiti faktai', cast: 'Aktoriai', caution: 'Įspėjimas', back: 'Atgal', navigation: { openSeason: 'Atidaryti sezoną', openSeries: 'Atidaryti serialą' } },
  wishlist: { title: 'Tavo wishlist serialams, filmams ir žaidimams.' },
  notifications: { title: 'Pranešimai' },
  profile: { title: 'Profilis' },
  actor: { filmography: 'Filmografija' },
})
