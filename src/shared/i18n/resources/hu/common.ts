import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const huCommon = createLocaleCommon({
  auth: { title: 'Bejelentkezés', continueWithGoogle: 'Folytatás Google-lel', logout: 'Kijelentkezés' },
  home: { catalogEyebrow: 'Mára kiválasztva', pendingDescription: 'Itt maradnak azok a megjelent címek, amelyeket már követsz, de még nem néztél meg vagy nem játszottál végig.' },
  audio: { mute: 'Hang némítása', unmute: 'Hang bekapcsolása' },
  language: { change: 'Nyelv módosítása' },
  nav: { menu: 'Navigáció', items: { wishlist: 'Wishlistem', favourites: 'Followingom', favouriteActors: 'Követett színészek', friendsPicks: 'Baráti ajánlók', calendar: 'Naptár' } },
  search: { eyebrow: 'Keresés mindenhol', placeholder: 'Címek keresése', submit: 'Keresés', seeAll: 'Összes megjelenítése', emptyTitle: 'Nincs találat' },
  details: { about: 'Erről a címről', quickFacts: 'Gyors tények', cast: 'Szereplők', caution: 'Figyelem', back: 'Vissza', navigation: { openSeason: 'Évad megnyitása', openSeries: 'Sorozat megnyitása' } },
  wishlist: { title: 'A wishlisted sorozatokhoz, filmekhez és játékokhoz.' },
  notifications: { title: 'Értesítések' },
  profile: { title: 'Profil' },
  actor: { filmography: 'Filmográfia' },
})
