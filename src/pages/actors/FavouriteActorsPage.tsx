import { CircularProgress, Typography } from '@mui/material'
import { Navigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { useFavouriteActorsQuery } from '@/features/actors/queries'
import { useAuthStore } from '@/lib/store/authStore'
import {
  Content,
  HeroCard,
  HeroDescription,
  HeroEyebrow,
  HeroTitle,
  NoticeCard,
  NoticeTitle,
  PageRoot,
  PageState,
} from '@/pages/home/HomePage.styles'
import { CastSection } from '@/shared/ui/cast/CastSection'

export const FavouriteActorsPage = () => {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const actorsQuery = useFavouriteActorsQuery(user?.uid ?? null)

  if (!isAuthResolved) {
    return (
      <PageState>
        <CircularProgress color="primary" />
      </PageState>
    )
  }

  if (!user) {
    return <Navigate to="/auth" />
  }

  return (
    <PageRoot>
      <Content>
        <HeroCard>
          <HeroEyebrow>{t('actors.eyebrow')}</HeroEyebrow>
          <HeroTitle>{t('actors.title')}</HeroTitle>
          <HeroDescription>{t('actors.description')}</HeroDescription>
        </HeroCard>

        {actorsQuery.isLoading ? (
          <PageState>
            <CircularProgress color="primary" />
          </PageState>
        ) : null}

        {!actorsQuery.isLoading && (actorsQuery.data?.length ?? 0) === 0 ? (
          <NoticeCard>
            <NoticeTitle variant="subtitle1">{t('actors.emptyTitle')}</NoticeTitle>
            <Typography color="text.secondary">{t('actors.emptyDescription')}</Typography>
          </NoticeCard>
        ) : null}

        {(actorsQuery.data?.length ?? 0) > 0 ? (
          <CastSection
            cast={(actorsQuery.data ?? []).map((actor) => ({
              id: actor.sourceId,
              name: actor.name,
              character: actor.knownForDepartment,
              imageUrl: actor.imageUrl,
              isDeceased: false,
              isRussian: false,
              isUkrainian: false,
            }))}
          />
        ) : null}
      </Content>
    </PageRoot>
  )
}

export default FavouriteActorsPage
