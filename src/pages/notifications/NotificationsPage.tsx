import { Avatar, CircularProgress, Typography } from '@mui/material'
import { Navigate, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { useAuthStore } from '@/lib/store/authStore'
import { useAllNotificationsQuery, useMarkNotificationReadMutation } from '@/features/social/queries'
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
  SectionsGrid,
} from '@/pages/home/HomePage.styles'
import { Card } from '@/shared/ui/Card'

export const NotificationsPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const notificationsQuery = useAllNotificationsQuery(user?.uid ?? null)
  const markReadMutation = useMarkNotificationReadMutation(user?.uid ?? null)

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
          <HeroEyebrow>{t('notifications.eyebrow')}</HeroEyebrow>
          <HeroTitle>{t('notifications.title')}</HeroTitle>
          <HeroDescription>{t('notifications.description')}</HeroDescription>
        </HeroCard>

        {(notificationsQuery.data?.length ?? 0) === 0 ? (
          <NoticeCard>
            <NoticeTitle variant="subtitle1">{t('notifications.emptyTitle')}</NoticeTitle>
            <Typography color="text.secondary">{t('notifications.emptyDescription')}</Typography>
          </NoticeCard>
        ) : (
          <SectionsGrid>
            {(notificationsQuery.data ?? []).map((notification) => (
              <Card
                key={notification.id}
                sx={{ p: 2.5, cursor: notification.href ? 'pointer' : 'default' }}
                onClick={() => {
                  void markReadMutation.mutateAsync(notification.id)
                  if (notification.href) {
                    void navigate({ to: notification.href as never })
                  }
                }}
              >
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <Avatar src={notification.actorPhotoURL ?? undefined} alt={notification.actorName ?? notification.title} />
                  <div>
                    <Typography sx={{ fontWeight: 700 }}>{notification.title}</Typography>
                    <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                      {notification.body}
                    </Typography>
                  </div>
                </div>
              </Card>
            ))}
          </SectionsGrid>
        )}
      </Content>
    </PageRoot>
  )
}
