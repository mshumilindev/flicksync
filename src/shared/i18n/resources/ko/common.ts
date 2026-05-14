import { createLocaleCommon } from '@/shared/i18n/resources/createLocaleCommon'

export const koCommon = createLocaleCommon({
  auth: { title: '로그인', continueWithGoogle: 'Google로 계속하기', logout: '로그아웃' },
  home: { catalogEyebrow: '오늘을 위한 선택', pendingDescription: '이미 팔로우했지만 아직 보지 않았거나 플레이하지 않은 공개된 타이틀이 여기에 남습니다.' },
  audio: { mute: '음소거', unmute: '음소거 해제' },
  language: { change: '언어 변경' },
  nav: { menu: '탐색', items: { wishlist: '내 Wishlist', favourites: '내 Following', favouriteActors: '팔로우한 배우', friendsPicks: '친구 추천', calendar: '캘린더' } },
  search: { eyebrow: '전체 검색', placeholder: '타이틀 검색', submit: '검색', seeAll: '모두 보기', emptyTitle: '검색 결과가 없습니다' },
  details: { about: '이 타이틀 정보', quickFacts: '빠른 정보', cast: '출연진', caution: '주의', back: '뒤로', navigation: { openSeason: '시즌 열기', openSeries: '시리즈 열기' } },
  wishlist: { title: '시리즈, 영화, 게임을 위한 너의 wishlist.' },
  notifications: { title: '알림' },
  profile: { title: '프로필' },
  actor: { filmography: '필모그래피' },
})
