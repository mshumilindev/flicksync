import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const csCommon = createLocaleCommon({
  auth: { title: 'Přihlásit se', continueWithGoogle: 'Pokračovat přes Google', logout: 'Odhlásit se' },
  home: { catalogEyebrow: 'Vybráno pro dnešek', pendingDescription: 'Tady zůstávají vydané tituly, které už sleduješ, ale ještě jsi je nedokoukal nebo nedohrál.' },
  audio: { mute: 'Vypnout zvuk', unmute: 'Zapnout zvuk' },
  language: { change: 'Změnit jazyk' },
  nav: { menu: 'Navigace', items: { wishlist: 'Můj Wishlist', favourites: 'Moje Following', favouriteActors: 'Sledovaní herci', friendsPicks: 'Tipy přátel', calendar: 'Kalendář' } },
  search: { eyebrow: 'Hledat všude', placeholder: 'Hledat tituly', submit: 'Hledat', seeAll: 'Zobrazit vše', emptyTitle: 'Nic nenalezeno' },
  details: { about: 'O tomto titulu', quickFacts: 'Rychlá fakta', cast: 'Obsazení', caution: 'Upozornění', back: 'Zpět', navigation: { openSeason: 'Otevřít sezónu', openSeries: 'Otevřít seriál' } },
  wishlist: { title: 'Tvůj wishlist pro seriály, filmy a hry.' },
  notifications: { title: 'Oznámení' },
  profile: { title: 'Profil' },
  actor: { filmography: 'Filmografie' },
})
