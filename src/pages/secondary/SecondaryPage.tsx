import { Navigate, useMatchRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { useAuthStore } from '@/lib/store/authStore'
import {
  Content,
  Description,
  Eyebrow,
  HeroCard,
  PageRoot,
  Title,
} from '@/pages/secondary/SecondaryPage.styles'

const getPageKey = (pathname: string) => {
  switch (pathname) {
    case '/favourites':
      return 'favourites'
    case '/friends-picks':
      return 'friendsPicks'
    case '/calendar':
      return 'calendar'
    case '/explore':
      return 'explore'
    default:
      return 'home'
  }
}

export const SecondaryPage = () => {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const matchRoute = useMatchRoute()

  if (!isAuthResolved) {
    return null
  }

  if (!user) {
    return <Navigate to="/auth" />
  }

  const pathname =
    (matchRoute({ to: '/favourites' }) && '/favourites') ||
    (matchRoute({ to: '/friends-picks' }) && '/friends-picks') ||
    (matchRoute({ to: '/calendar' }) && '/calendar') ||
    (matchRoute({ to: '/explore' }) && '/explore') ||
    '/'

  const pageKey = getPageKey(pathname)

  return (
    <PageRoot>
      <Content>
        <HeroCard>
          <Eyebrow>{t('secondary.eyebrow')}</Eyebrow>
          <Title>{t(`secondary.${pageKey}.title`)}</Title>
          <Description>{t(`secondary.${pageKey}.description`)}</Description>
        </HeroCard>
      </Content>
    </PageRoot>
  )
}
