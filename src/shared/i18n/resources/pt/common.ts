import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const ptCommon = createLocaleCommon({
  auth: { title: 'Entrar', continueWithGoogle: 'Continuar com Google', logout: 'Sair' },
  home: { catalogEyebrow: 'Escolhido para hoje', pendingDescription: 'Os títulos que já segues, mas ainda não viste ou jogaste, ficam aqui até os concluíres.' },
  audio: { mute: 'Silenciar', unmute: 'Ativar som' },
  language: { change: 'Mudar idioma' },
  nav: { menu: 'Navegação', items: { wishlist: 'A minha Wishlist', favourites: 'O meu Following', favouriteActors: 'Atores seguidos', friendsPicks: 'Escolhas dos amigos', calendar: 'Calendário' } },
  search: { eyebrow: 'Pesquisar tudo', placeholder: 'Pesquisar títulos', submit: 'Pesquisar', seeAll: 'Ver tudo', emptyTitle: 'Nada corresponde à pesquisa' },
  details: { about: 'Sobre este título', quickFacts: 'Factos rápidos', cast: 'Elenco', caution: 'Aviso', back: 'Voltar', navigation: { openSeason: 'Abrir temporada', openSeries: 'Abrir série' } },
  wishlist: { title: 'A tua wishlist de séries, filmes e jogos.' },
  notifications: { title: 'Notificações' },
  profile: { title: 'Perfil' },
  actor: { filmography: 'Filmografia' },
})
