import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const jaCommon = createLocaleCommon({
  auth: { title: 'ログイン', continueWithGoogle: 'Google で続行', logout: 'ログアウト' },
  home: { catalogEyebrow: '今日のおすすめ', pendingDescription: 'すでにフォローしている公開済みタイトルのうち、まだ観終わっていない・遊び終わっていないものがここに表示されます。' },
  audio: { mute: 'ミュート', unmute: 'ミュート解除' },
  language: { change: '言語を変更' },
  nav: { menu: 'ナビゲーション', items: { wishlist: 'マイ Wishlist', favourites: 'マイ Following', favouriteActors: 'フォロー中の俳優', friendsPicks: '友だちのおすすめ', calendar: 'カレンダー' } },
  search: { eyebrow: 'すべてを検索', placeholder: 'タイトルを検索', submit: '検索', seeAll: 'すべて表示', emptyTitle: '一致する結果がありません' },
  details: { about: 'このタイトルについて', quickFacts: 'クイック情報', cast: 'キャスト', caution: '注意', back: '戻る', navigation: { openSeason: 'シーズンを開く', openSeries: 'シリーズを開く' } },
  wishlist: { title: 'シリーズ・映画・ゲームの Wishlist。' },
  notifications: { title: '通知' },
  profile: { title: 'プロフィール' },
  actor: { filmography: 'フィルモグラフィー' },
})
