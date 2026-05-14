import RssFeedRoundedIcon from '@mui/icons-material/RssFeedRounded'
import { useNavigate } from '@tanstack/react-router'
import { CircularProgress, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'

import { useFavouriteActorsQuery, useToggleFavouriteActorMutation } from '@/features/actors/queries'
import type { ActorDetails } from '@/features/discover/types'
import type { CastGroup as CastGroupType, CastMember } from '@/features/discover/types'
import { useAuthStore } from '@/lib/store/authStore'
import { ActionButton } from '@/pages/details/DetailsPage.styles'
import { Card } from '@/shared/ui/Card'
import { Tooltip } from '@/shared/ui/Tooltip'
import {
  CastButton,
  CastBottomContent,
  CastCharacter,
  CastGroup,
  CastGroups,
  CastGroupTitle,
  CastGrid,
  CastMedia,
  CastName,
  CastPortrait,
  CastPortraitMuted,
  CastPortraitFallback,
  CastSignalBadge,
  CastSignalOverlay,
  CastTopActions,
} from '@/shared/ui/cast/CastSection.styles'

type CastSectionProps = {
  cast?: CastMember[]
  groups?: CastGroupType[]
}

const CastCards = ({ cast }: { cast: CastMember[] }) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const favouriteActorsQuery = useFavouriteActorsQuery(user?.uid ?? null)
  const toggleFavouriteActorMutation = useToggleFavouriteActorMutation(user?.uid ?? null)
  const favouriteActorIds = new Set((favouriteActorsQuery.data ?? []).map((item) => item.sourceId))

  return (
    <CastGrid>
      {cast.map((member) => (
        <Card
          key={member.id}
          sx={{
            p: 1.5,
            cursor: 'pointer',
            transition:
              'background-color 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            '&:hover': {
              backgroundColor: 'rgba(255,255,255,0.045)',
              boxShadow: 'var(--card-hover-glow)',
            },
            '&:hover img': {
              boxShadow:
                '0 24px 42px rgba(0, 0, 0, 0.36), -16px -16px 28px rgba(255, 122, 26, 0.28), 18px 18px 30px rgba(124, 70, 255, 0.24)',
              filter: 'saturate(1.1) brightness(1.05)',
            },
          }}
          role="button"
          tabIndex={0}
          onClick={() => {
            void navigate({
              to: '/person/$sourceId',
              params: {
                sourceId: member.id,
              },
            })
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' && event.key !== ' ') {
              return
            }

            event.preventDefault()
            void navigate({
              to: '/person/$sourceId',
              params: {
                sourceId: member.id,
              },
            })
          }}
        >
          <CastButton>
            <CastMedia>
              <CastTopActions>
                <Tooltip
                  title={
                    favouriteActorIds.has(member.id)
                      ? t('actor.removeFavourite')
                      : t('actor.addFavourite')
                  }
                >
                  <ActionButton
                    type="button"
                    active={favouriteActorIds.has(member.id)}
                    disabled={toggleFavouriteActorMutation.isPending}
                    onClick={(event) => {
                      event.preventDefault()
                      event.stopPropagation()

                      const actorPayload: ActorDetails = {
                        id: member.id,
                        name: member.name,
                        biography: '',
                        imageUrl: member.imageUrl,
                        knownForDepartment: null,
                        isDeceased: member.isDeceased,
                        isRussian: member.isRussian,
                        isUkrainian: member.isUkrainian,
                        warnings: [],
                        highlights: [],
                        credits: [],
                      }

                      void toggleFavouriteActorMutation.mutateAsync(actorPayload)
                    }}
                  >
                    {toggleFavouriteActorMutation.isPending ? (
                      <CircularProgress size={18} thickness={5} sx={{ color: 'currentColor' }} />
                    ) : (
                      <RssFeedRoundedIcon />
                    )}
                  </ActionButton>
                </Tooltip>
              </CastTopActions>

              {member.imageUrl ? (
                member.isDeceased ? (
                  <CastPortraitMuted src={member.imageUrl} alt={member.name} loading="lazy" />
                ) : (
                  <CastPortrait src={member.imageUrl} alt={member.name} loading="lazy" />
                )
              ) : (
                <CastPortraitFallback aria-hidden="true" />
              )}
              {member.isDeceased ? <CastSignalOverlay tone="deceased" /> : null}
              {member.isRussian ? <CastSignalOverlay tone="russian" /> : null}
              {member.isDeceased ? (
                <CastSignalBadge tone="deceased" aria-hidden="true">
                  <Typography component="span" sx={{ fontSize: '1rem', lineHeight: 1 }}>
                    †
                  </Typography>
                </CastSignalBadge>
              ) : null}
              {member.isRussian ? (
                <CastSignalBadge tone="russian" aria-hidden="true">
                  <Typography component="span" sx={{ fontSize: '1rem', lineHeight: 1 }}>
                    🐷
                  </Typography>
                </CastSignalBadge>
              ) : null}
              {!member.isRussian && member.isUkrainian ? (
                <CastSignalBadge tone="ukrainian" aria-hidden="true">
                  <Typography component="span" sx={{ fontSize: '1rem', lineHeight: 1 }}>
                    🇺🇦
                  </Typography>
                </CastSignalBadge>
              ) : null}
            </CastMedia>

            <CastBottomContent>
              <CastName>{member.name}</CastName>
              {member.character ? <CastCharacter>{member.character}</CastCharacter> : null}
            </CastBottomContent>
          </CastButton>
        </Card>
      ))}
    </CastGrid>
  )
}

export const CastSection = ({ cast = [], groups = [] }: CastSectionProps) => {
  const visibleGroups = groups.filter((group) => group.cast.length > 0)

  if (visibleGroups.length > 0) {
    return (
      <CastGroups>
        {visibleGroups.map((group) => (
          <CastGroup key={group.key}>
            <CastGroupTitle>{group.title}</CastGroupTitle>
            <CastCards cast={group.cast} />
          </CastGroup>
        ))}
      </CastGroups>
    )
  }

  if (cast.length === 0) {
    return null
  }

  return <CastCards cast={cast} />
}
