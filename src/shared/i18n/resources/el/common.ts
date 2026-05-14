import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const elCommon = createLocaleCommon({
  auth: { title: 'Σύνδεση', continueWithGoogle: 'Συνέχεια με Google', logout: 'Αποσύνδεση' },
  home: { catalogEyebrow: 'Επιλεγμένο για σήμερα', pendingDescription: 'Εδώ μένουν οι τίτλοι που ήδη ακολουθείς αλλά δεν έχεις ακόμη δει ή παίξει.' },
  audio: { mute: 'Σίγαση', unmute: 'Ενεργοποίηση ήχου' },
  language: { change: 'Αλλαγή γλώσσας' },
  nav: { menu: 'Πλοήγηση', items: { wishlist: 'Η Wishlist μου', favourites: 'Το Following μου', favouriteActors: 'Αγαπημένοι ηθοποιοί', friendsPicks: 'Επιλογές φίλων', calendar: 'Ημερολόγιο' } },
  search: { eyebrow: 'Αναζήτηση παντού', placeholder: 'Αναζήτηση τίτλων', submit: 'Αναζήτηση', seeAll: 'Δες όλα', emptyTitle: 'Δεν βρέθηκε τίποτα' },
  details: { about: 'Σχετικά με αυτόν τον τίτλο', quickFacts: 'Γρήγορα στοιχεία', cast: 'Καστ', caution: 'Προσοχή', back: 'Πίσω', navigation: { openSeason: 'Άνοιγμα σεζόν', openSeries: 'Άνοιγμα σειράς' } },
  wishlist: { title: 'Η wishlist σου για σειρές, ταινίες και παιχνίδια.' },
  notifications: { title: 'Ειδοποιήσεις' },
  profile: { title: 'Προφίλ' },
  actor: { filmography: 'Φιλμογραφία' },
})
