import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const frCommon = createLocaleCommon({
  auth: { title: 'Connexion', continueWithGoogle: 'Continuer avec Google', logout: 'Se déconnecter' },
  home: { catalogEyebrow: "Choisi pour aujourd'hui", pendingDescription: 'Les titres déjà suivis, mais pas encore vus ou joués, restent ici jusqu’à ce que tu les termines.' },
  audio: { mute: 'Couper le son', unmute: 'Activer le son' },
  language: { change: 'Changer la langue' },
  nav: { menu: 'Navigation', items: { wishlist: 'Ma Wishlist', favourites: 'Mon Following', favouriteActors: 'Acteurs suivis', friendsPicks: 'Choix des amis', calendar: 'Calendrier' } },
  search: { eyebrow: 'Tout rechercher', placeholder: 'Rechercher des titres', submit: 'Rechercher', seeAll: 'Tout afficher', emptyTitle: 'Aucun résultat' },
  details: { about: 'À propos de ce titre', quickFacts: 'Infos rapides', cast: 'Casting', caution: 'Attention', back: 'Retour', navigation: { openSeason: 'Ouvrir la saison', openSeries: 'Ouvrir la série' } },
  wishlist: { title: 'Ta wishlist pour les séries, films et jeux.' },
  notifications: { title: 'Notifications' },
  profile: { title: 'Profil' },
  actor: { filmography: 'Filmographie' },
})
