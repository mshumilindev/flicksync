import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const deCommon = createLocaleCommon({
  auth: { title: 'Anmelden', continueWithGoogle: 'Mit Google fortfahren', logout: 'Abmelden' },
  home: { catalogEyebrow: 'Für heute gewählt', pendingDescription: 'Bereits gefolgte Titel, die noch auf dich warten, bleiben hier, bis du sie abgeschlossen hast.' },
  audio: { mute: 'Ton aus', unmute: 'Ton an' },
  language: { change: 'Sprache ändern' },
  nav: { menu: 'Navigation', items: { wishlist: 'Meine Wishlist', favourites: 'Mein Following', favouriteActors: 'Gefolgte Schauspieler', friendsPicks: 'Tipps von Freunden', calendar: 'Kalender' } },
  search: { eyebrow: 'Alles durchsuchen', placeholder: 'Titel suchen', submit: 'Suchen', seeAll: 'Alle anzeigen', emptyTitle: 'Nichts gefunden' },
  details: { about: 'Über diesen Titel', quickFacts: 'Kurzinfos', cast: 'Besetzung', caution: 'Hinweis', back: 'Zurück', navigation: { openSeason: 'Staffel öffnen', openSeries: 'Serie öffnen' } },
  wishlist: { title: 'Deine Wishlist für Serien, Filme und Spiele.' },
  notifications: { title: 'Benachrichtigungen' },
  profile: { title: 'Profil' },
  actor: { filmography: 'Filmografie' },
})
