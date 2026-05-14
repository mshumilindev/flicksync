import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const bgCommon = createLocaleCommon({
  auth: { title: 'Вход', continueWithGoogle: 'Продължи с Google', logout: 'Изход' },
  home: { catalogEyebrow: 'Подбрано за днес', pendingDescription: 'Тук остават излезлите заглавия, които вече следваш, но още не си гледал или играл.' },
  audio: { mute: 'Заглуши', unmute: 'Пусни звук' },
  language: { change: 'Смени езика' },
  nav: { menu: 'Навигация', items: { wishlist: 'Моят Wishlist', favourites: 'Моето Following', favouriteActors: 'Следвани актьори', friendsPicks: 'Избори на приятели', calendar: 'Календар' } },
  search: { eyebrow: 'Търси навсякъде', placeholder: 'Търси заглавия', submit: 'Търси', seeAll: 'Покажи всички', emptyTitle: 'Няма съвпадения' },
  details: { about: 'За това заглавие', quickFacts: 'Бързи факти', cast: 'Актьорски състав', caution: 'Внимание', back: 'Назад', navigation: { openSeason: 'Отвори сезон', openSeries: 'Отвори сериал' } },
  wishlist: { title: 'Твоят wishlist за сериали, филми и игри.' },
  notifications: { title: 'Известия' },
  profile: { title: 'Профил' },
  actor: { filmography: 'Филмография' },
})
