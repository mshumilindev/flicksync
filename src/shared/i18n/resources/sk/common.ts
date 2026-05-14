import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const skCommon = createLocaleCommon({
  auth: { title: 'Prihlásiť sa', continueWithGoogle: 'Pokračovať cez Google', logout: 'Odhlásiť sa' },
  home: { catalogEyebrow: 'Vybrané na dnes', pendingDescription: 'Tu ostávajú vydané tituly, ktoré už sleduješ, ale ešte si ich nedopozeral alebo nedohral.' },
  audio: { mute: 'Stlmiť zvuk', unmute: 'Zapnúť zvuk' },
  language: { change: 'Zmeniť jazyk' },
  nav: { menu: 'Navigácia', items: { wishlist: 'Môj Wishlist', favourites: 'Moje Following', favouriteActors: 'Sledovaní herci', friendsPicks: 'Výbery priateľov', calendar: 'Kalendár' } },
  search: { eyebrow: 'Hľadať všade', placeholder: 'Hľadať tituly', submit: 'Hľadať', seeAll: 'Zobraziť všetko', emptyTitle: 'Nič sa nenašlo' },
  details: { about: 'O tomto titule', quickFacts: 'Rýchle fakty', cast: 'Obsadenie', caution: 'Upozornenie', back: 'Späť', navigation: { openSeason: 'Otvoriť sezónu', openSeries: 'Otvoriť seriál' } },
  wishlist: { title: 'Tvoj wishlist pre seriály, filmy a hry.' },
  notifications: { title: 'Notifikácie' },
  profile: { title: 'Profil' },
  actor: { filmography: 'Filmografia' },
})
