import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const roCommon = createLocaleCommon({
  auth: { title: 'Autentificare', continueWithGoogle: 'Continuă cu Google', logout: 'Deconectare' },
  home: { catalogEyebrow: 'Ales pentru azi', pendingDescription: 'Aici rămân titlurile deja urmărite de tine, dar încă nevăzute sau nejucate.' },
  audio: { mute: 'Oprește sunetul', unmute: 'Pornește sunetul' },
  language: { change: 'Schimbă limba' },
  nav: { menu: 'Navigare', items: { wishlist: 'Wishlist-ul meu', favourites: 'Following-ul meu', favouriteActors: 'Actori urmăriți', friendsPicks: 'Alegerile prietenilor', calendar: 'Calendar' } },
  search: { eyebrow: 'Caută peste tot', placeholder: 'Caută titluri', submit: 'Caută', seeAll: 'Vezi tot', emptyTitle: 'Nicio potrivire' },
  details: { about: 'Despre acest titlu', quickFacts: 'Detalii rapide', cast: 'Distribuție', caution: 'Atenție', back: 'Înapoi', navigation: { openSeason: 'Deschide sezonul', openSeries: 'Deschide serialul' } },
  wishlist: { title: 'Wishlist-ul tău pentru seriale, filme și jocuri.' },
  notifications: { title: 'Notificări' },
  profile: { title: 'Profil' },
  actor: { filmography: 'Filmografie' },
})
