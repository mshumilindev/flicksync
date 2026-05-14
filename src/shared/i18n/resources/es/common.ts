import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const esCommon = createLocaleCommon({
  auth: { title: 'Iniciar sesión', continueWithGoogle: 'Continuar con Google', logout: 'Cerrar sesión' },
  home: { catalogEyebrow: 'Elegido para hoy', pendingDescription: 'Los títulos que ya sigues, pero que todavía no has visto o jugado, se quedan aquí hasta que los termines.' },
  audio: { mute: 'Silenciar', unmute: 'Activar sonido' },
  language: { change: 'Cambiar idioma' },
  nav: { menu: 'Navegación', items: { wishlist: 'Mi Wishlist', favourites: 'Mi Following', favouriteActors: 'Actores seguidos', friendsPicks: 'Elecciones de amigos', calendar: 'Calendario' } },
  search: { eyebrow: 'Buscar en todo', placeholder: 'Buscar títulos', submit: 'Buscar', seeAll: 'Ver todo', emptyTitle: 'Nada coincide con la búsqueda' },
  details: { about: 'Sobre este título', quickFacts: 'Datos rápidos', cast: 'Reparto', caution: 'Precaución', back: 'Volver', navigation: { openSeason: 'Abrir temporada', openSeries: 'Abrir serie' } },
  wishlist: { title: 'Tu wishlist de series, películas y juegos.' },
  notifications: { title: 'Notificaciones' },
  profile: { title: 'Perfil' },
  actor: { filmography: 'Filmografía' },
})
