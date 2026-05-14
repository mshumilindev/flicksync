import { Box, Typography } from '@mui/material'
import { keyframes, styled } from '@mui/material/styles'

const badgeGlowShift = keyframes({
  '0%': {
    textShadow: '0 0 12px rgba(176, 132, 255, 0.28), 0 0 24px rgba(115, 80, 236, 0.16)',
    filter: 'brightness(0.98)',
  },
  '28%': {
    textShadow: '0 0 14px rgba(145, 222, 255, 0.28), 0 0 28px rgba(109, 133, 255, 0.24)',
    filter: 'brightness(1.04)',
  },
  '56%': {
    textShadow: '0 0 18px rgba(208, 178, 255, 0.36), 0 0 32px rgba(121, 73, 247, 0.28)',
    filter: 'brightness(1.08)',
  },
  '100%': {
    textShadow: '0 0 12px rgba(176, 132, 255, 0.28), 0 0 24px rgba(115, 80, 236, 0.16)',
    filter: 'brightness(0.98)',
  },
})

const PendingMediaBadgeRoot = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  minHeight: '64px',
  padding: '10px 12px',
  borderRadius: '18px',
  background:
    'linear-gradient(160deg, rgba(79, 40, 140, 0.96) 0%, rgba(63, 28, 122, 0.98) 48%, rgba(43, 17, 92, 0.98) 100%)',
  border: '1px solid rgba(177, 137, 255, 0.62)',
  boxShadow:
    '0 20px 42px rgba(31, 11, 72, 0.48), inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -10px 24px rgba(18, 6, 46, 0.26)',
  color: '#ffffff',
})

const PendingMediaBadgeText = styled(Typography)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '10px',
  width: '100%',
  fontSize: '0.68rem',
  lineHeight: 1.12,
  fontWeight: 800,
  letterSpacing: '0.03em',
  color: 'inherit',
})

const PendingMediaBadgeCount = styled('span')({
  display: 'inline-flex',
  alignItems: 'center',
  alignSelf: 'stretch',
  minWidth: '1.9em',
  justifyContent: 'center',
  fontSize: '1.18rem',
  lineHeight: 0.88,
  fontWeight: 900,
  letterSpacing: '-0.05em',
  color: '#ffffff',
  animation: `${badgeGlowShift} 4.2s ease-in-out infinite`,
})

const PendingMediaBadgeBody = styled('span')({
  display: 'inline-flex',
  flexDirection: 'column',
  justifyContent: 'center',
  textAlign: 'left',
  minHeight: '2.24em',
  color: 'rgba(255,255,255,0.95)',
})

const PendingMediaBadgeLead = styled('span')({
  fontSize: '0.68rem',
  lineHeight: 1.08,
  fontWeight: 800,
})

const PendingMediaBadgeSuffix = styled('span')({
  fontSize: '0.68rem',
  lineHeight: 1.08,
  fontWeight: 800,
  color: 'rgba(255,255,255,0.94)',
})

export const PendingMediaBadge = ({ label }: { label: string }) => (
  <PendingMediaBadgeRoot>
    <PendingMediaBadgeText>
      {(() => {
        const match = label.match(/(\d+)/)

        if (!match || match.index == null) {
          return label
        }

        const [count] = match
        const before = label.slice(0, match.index).trim()
        const after = label.slice(match.index + count.length).trim()

        return (
          <>
            <PendingMediaBadgeCount>{count}</PendingMediaBadgeCount>
            <PendingMediaBadgeBody>
              {before ? <PendingMediaBadgeLead>{before}</PendingMediaBadgeLead> : null}
              {after ? <PendingMediaBadgeSuffix>{after}</PendingMediaBadgeSuffix> : null}
            </PendingMediaBadgeBody>
          </>
        )
      })()}
    </PendingMediaBadgeText>
  </PendingMediaBadgeRoot>
)
