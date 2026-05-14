import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded'
import { Avatar, CircularProgress, InputBase, Typography } from '@mui/material'
import { Navigate, useNavigate } from '@tanstack/react-router'
import { startTransition, useDeferredValue, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useAuthStore } from '@/lib/store/authStore'
import { useFriendsQuery, useIncomingFriendRequestsQuery, useRespondToFriendRequestMutation, useSendFriendRequestMutation, useUserSearchQuery } from '@/features/social/queries'
import {
  Content,
  HeroCard,
  HeroDescription,
  HeroEyebrow,
  HeroTitle,
  PageRoot,
  PageState,
  SectionsGrid,
} from '@/pages/home/HomePage.styles'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'

export const FriendsPicksPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const isAuthResolved = useAuthStore((state) => state.isAuthResolved)
  const [searchValue, setSearchValue] = useState('')
  const deferredSearch = useDeferredValue(searchValue)
  const friendsQuery = useFriendsQuery(user?.uid ?? null)
  const incomingRequestsQuery = useIncomingFriendRequestsQuery(user?.uid ?? null)
  const searchQuery = useUserSearchQuery(deferredSearch, user?.uid ?? null)
  const sendRequestMutation = useSendFriendRequestMutation(user)
  const respondMutation = useRespondToFriendRequestMutation(user?.uid ?? null)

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

  const friendIds = new Set((friendsQuery.data ?? []).map((friend) => friend.uid))
  const searchableUsers = (searchQuery.data ?? []).filter((profile) => !friendIds.has(profile.uid))

  return (
    <PageRoot>
      <Content>
        <HeroCard>
          <HeroEyebrow>{t('friends.eyebrow')}</HeroEyebrow>
          <HeroTitle>{t('friends.title')}</HeroTitle>
          <HeroDescription>{t('friends.description')}</HeroDescription>
        </HeroCard>

        <Card sx={{ p: 3 }}>
          <Typography sx={{ fontWeight: 700, mb: 1.5 }}>{t('friends.searchTitle')}</Typography>
          <InputBase
            value={searchValue}
            onChange={(event) => {
              startTransition(() => {
                setSearchValue(event.target.value)
              })
            }}
            placeholder={t('friends.searchPlaceholder')}
            sx={{
              width: '100%',
              px: 1.5,
              py: 1,
              borderRadius: '16px',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'rgba(255,255,255,0.92)',
              background: 'rgba(255,255,255,0.03)',
            }}
          />

          {deferredSearch.trim().length >= 2 ? (
            <SectionsGrid sx={{ mt: 2 }}>
              {(searchableUsers ?? []).map((profile) => (
                <Card
                  key={profile.uid}
                  sx={{
                    p: 2,
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 2,
                    alignItems: 'center',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar src={profile.photoURL ?? undefined} alt={profile.displayName} />
                    <div>
                      <Typography sx={{ fontWeight: 700 }}>{profile.displayName}</Typography>
                      <Typography color="text.secondary">{profile.email ?? 'No public email'}</Typography>
                    </div>
                  </div>

                  <Button
                    variant="outlined"
                    startIcon={<PersonAddRoundedIcon />}
                    onClick={() => {
                      void sendRequestMutation.mutateAsync(profile)
                    }}
                    sx={{ width: 'auto' }}
                  >
                    {t('friends.addFriend')}
                  </Button>
                </Card>
              ))}
            </SectionsGrid>
          ) : null}
        </Card>

        {(incomingRequestsQuery.data?.length ?? 0) > 0 ? (
          <Card sx={{ p: 3 }}>
            <Typography sx={{ fontWeight: 700, mb: 1.5 }}>{t('friends.requestsTitle')}</Typography>
            <SectionsGrid>
              {(incomingRequestsQuery.data ?? []).map((request) => (
                <Card
                  key={request.id}
                  sx={{
                    p: 2,
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 2,
                    alignItems: 'center',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar src={request.fromPhotoURL ?? undefined} alt={request.fromDisplayName} />
                    <Typography sx={{ fontWeight: 700 }}>{request.fromDisplayName}</Typography>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button
                      variant="outlined"
                      onClick={() => {
                        void respondMutation.mutateAsync({ request, accept: true })
                      }}
                      sx={{ width: 'auto' }}
                    >
                      {t('friends.accept')}
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={() => {
                        void respondMutation.mutateAsync({ request, accept: false })
                      }}
                      sx={{ width: 'auto' }}
                    >
                      {t('friends.decline')}
                    </Button>
                  </div>
                </Card>
              ))}
            </SectionsGrid>
          </Card>
        ) : null}

        {(friendsQuery.data?.length ?? 0) > 0 ? (
          <Card sx={{ p: 3 }}>
            <Typography sx={{ fontWeight: 700, mb: 1.5 }}>{t('friends.listTitle')}</Typography>
            <SectionsGrid>
              {(friendsQuery.data ?? []).map((friend) => (
                <Card
                  key={friend.uid}
                  sx={{
                    p: 2,
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 2,
                    alignItems: 'center',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar src={friend.photoURL ?? undefined} alt={friend.displayName} />
                    <Typography sx={{ fontWeight: 700 }}>{friend.displayName}</Typography>
                  </div>

                  <Button
                    variant="outlined"
                    onClick={() => {
                      void navigate({ to: '/friends/$friendUid', params: { friendUid: friend.uid } })
                    }}
                    sx={{ width: 'auto' }}
                  >
                    {t('friends.openLibrary')}
                  </Button>
                </Card>
              ))}
            </SectionsGrid>
          </Card>
        ) : null}
      </Content>
    </PageRoot>
  )
}
