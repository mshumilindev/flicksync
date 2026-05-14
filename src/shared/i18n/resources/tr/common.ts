import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const trCommon = createLocaleCommon({
  auth: { title: 'Giriş yap', continueWithGoogle: 'Google ile devam et', logout: 'Çıkış yap' },
  home: { catalogEyebrow: 'Bugün için seçildi', pendingDescription: 'Takip ettiğin ama henüz izlemediğin ya da oynamadığın yayınlanmış yapımlar burada kalır.' },
  audio: { mute: 'Sesi kapat', unmute: 'Sesi aç' },
  language: { change: 'Dili değiştir' },
  nav: { menu: 'Gezinme', items: { wishlist: 'Wishlist’im', favourites: 'Following’im', favouriteActors: 'Takip edilen oyuncular', friendsPicks: 'Arkadaş seçimleri', calendar: 'Takvim' } },
  search: { eyebrow: 'Her yerde ara', placeholder: 'Başlık ara', submit: 'Ara', seeAll: 'Hepsini gör', emptyTitle: 'Sonuç bulunamadı' },
  details: { about: 'Bu yapım hakkında', quickFacts: 'Hızlı bilgiler', cast: 'Oyuncular', caution: 'Uyarı', back: 'Geri', navigation: { openSeason: 'Sezonu aç', openSeries: 'Diziyi aç' } },
  wishlist: { title: 'Dizi, film ve oyunlar için wishlist’in.' },
  notifications: { title: 'Bildirimler' },
  profile: { title: 'Profil' },
  actor: { filmography: 'Filmografi' },
})
