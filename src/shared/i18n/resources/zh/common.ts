import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const zhCommon = createLocaleCommon({
  auth: { title: '登录', continueWithGoogle: '使用 Google 继续', logout: '退出登录' },
  home: { catalogEyebrow: '今日推荐', pendingDescription: '这里会显示你已经关注、但还没看完或玩完的已发布内容。' },
  audio: { mute: '静音', unmute: '取消静音' },
  language: { change: '切换语言' },
  nav: { menu: '导航', items: { wishlist: '我的 Wishlist', favourites: '我的 Following', favouriteActors: '已关注演员', friendsPicks: '好友推荐', calendar: '日历' } },
  search: { eyebrow: '搜索全部内容', placeholder: '搜索标题', submit: '搜索', seeAll: '查看全部', emptyTitle: '没有匹配结果' },
  details: { about: '关于这个条目', quickFacts: '快速信息', cast: '演员阵容', caution: '注意', back: '返回', navigation: { openSeason: '打开季详情', openSeries: '打开剧集详情' } },
  wishlist: { title: '你的剧集、电影和游戏 wishlist。' },
  notifications: { title: '通知' },
  profile: { title: '个人资料' },
  actor: { filmography: '作品列表' },
})
