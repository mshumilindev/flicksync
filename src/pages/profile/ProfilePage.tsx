import { Box, CircularProgress, Typography } from '@mui/material'
import { Navigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { useFriendsQuery } from '@/features/social/queries'
import { useAuthStore } from '@/lib/store/authStore'
import {
  Content,
  HeroCard,
  HeroEyebrow,
  HeroTitle,
  PageRoot,
  PageState,
  SectionsGrid,
} from '@/pages/home/HomePage.styles'
import { Card } from '@/shared/ui/Card'
import { backdropFallbackAfter } from '@/shared/ui/images/fallbackStyles'
import { toHighQualityGoogleProfileImage } from '@/shared/ui/images/googleProfileImage'

const ProfileImageFallback = () => (
  <Box
    aria-hidden="true"
    sx={{
      position: 'relative',
      width: '100%',
      maxWidth: 220,
      aspectRatio: '2 / 3',
      borderRadius: '22px',
      border: '1px solid rgba(255,255,255,0.08)',
      background:
        'radial-gradient(circle at top, rgba(255,122,26,0.22) 0%, rgba(255,122,26,0) 36%), linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.014) 100%)',
      '&::after': backdropFallbackAfter,
    }}
  />
)

export const ProfilePage = () => {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const friendsQuery = useFriendsQuery(user?.uid ?? null)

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

  const effectiveName = user.displayName ?? t('profile.title')
  const photoUrl = toHighQualityGoogleProfileImage(user.photoURL, 1024)

  return (
    <PageRoot>
      <Content>
        <HeroCard>
          <Box
            sx={{
              display: 'grid',
              gap: 3,
              gridTemplateColumns: '220px minmax(0, 1fr)',
              alignItems: 'center',
              '@media (max-width: 720px)': {
                gridTemplateColumns: '1fr',
              },
            }}
          >
            {photoUrl ? (
              <Box
                component="img"
                src={photoUrl}
                alt={effectiveName}
                referrerPolicy="no-referrer"
                loading="eager"
                sx={{
                  width: '100%',
                  maxWidth: 220,
                  aspectRatio: '2 / 3',
                  objectFit: 'cover',
                  borderRadius: '22px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  justifySelf: 'center',
                }}
              />
            ) : (
              <ProfileImageFallback />
            )}

            <div>
              <HeroEyebrow>{t('profile.eyebrow')}</HeroEyebrow>
              <HeroTitle sx={{ maxWidth: 'none' }}>{effectiveName}</HeroTitle>
            </div>
          </Box>
        </HeroCard>

        {(friendsQuery.data?.length ?? 0) > 0 ? (
          <Card sx={{ p: 3 }}>
            <HeroEyebrow>{t('profile.friends')}</HeroEyebrow>
            <SectionsGrid sx={{ mt: 2 }}>
              {(friendsQuery.data ?? []).map((friend) => (
                <Card key={friend.uid} sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  {friend.photoURL ? (
                    <Box
                      component="img"
                      src={toHighQualityGoogleProfileImage(friend.photoURL, 256) ?? friend.photoURL}
                      alt={friend.displayName}
                      referrerPolicy="no-referrer"
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '1px solid rgba(255,255,255,0.08)',
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: '50%',
                        display: 'grid',
                        placeItems: 'center',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        color: 'rgba(248,250,252,0.92)',
                        fontWeight: 800,
                      }}
                    >
                      {(friend.displayName ?? 'U').slice(0, 1).toUpperCase()}
                    </Box>
                  )}
                  <Typography sx={{ color: 'rgba(248,250,252,0.92)', fontWeight: 700 }}>
                    {friend.displayName}
                  </Typography>
                </Card>
              ))}
            </SectionsGrid>
          </Card>
        ) : null}
      </Content>
    </PageRoot>
  )
}
