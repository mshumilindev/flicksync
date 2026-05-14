import { Box, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'

import { Card } from '@/shared/ui/Card'

type SignalTone = 'caution' | 'celebration'

const BannerCard = styled(Card)<{ tone: SignalTone }>(({ theme, tone }) => ({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  alignItems: 'center',
  gap: '14px',
  padding: '18px 20px',
  minHeight: tone === 'celebration' ? 88 : 76,
  border:
    tone === 'caution'
      ? '1px solid rgba(255, 84, 84, 0.56)'
      : '1px solid rgba(92, 201, 118, 0.44)',
  background:
    tone === 'caution'
      ? 'linear-gradient(90deg, rgba(255, 58, 58, 0.94) 0%, rgba(184, 20, 20, 0.94) 100%)'
      : 'linear-gradient(180deg, rgba(47, 154, 88, 0.96) 0%, rgba(28, 124, 70, 0.96) 100%)',
  boxShadow:
    tone === 'caution'
      ? '0 18px 40px rgba(120, 6, 6, 0.26)'
      : '0 18px 40px rgba(18, 87, 49, 0.24)',
  [theme.breakpoints.down('sm')]: {
    gridTemplateColumns: '1fr',
    gap: '8px',
  },
}))

const BannerTitleRow = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
})

const BannerTitle = styled(Typography)<{ tone: SignalTone }>(({ tone }) => ({
  fontSize: '0.78rem',
  lineHeight: 1.2,
  fontWeight: 900,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: 'rgba(255,250,246,0.98)',
  textShadow: tone === 'celebration' ? '0 1px 8px rgba(15, 26, 52, 0.28)' : 'none',
}))

const BannerIcon = styled('span')({
  display: 'inline-grid',
  placeItems: 'center',
  width: '26px',
  height: '26px',
  fontSize: '1rem',
  lineHeight: 1,
  flexShrink: 0,
})

const BannerTextRow = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px 12px',
  alignItems: 'center',
})

const BannerText = styled(Typography)<{ tone: SignalTone }>(({ tone }) => ({
  fontSize: '0.9rem',
  lineHeight: 1.45,
  fontWeight: 600,
  color: 'rgba(255,250,246,0.94)',
  textShadow: tone === 'celebration' ? '0 1px 8px rgba(15, 26, 52, 0.22)' : 'none',
}))

type SignalBannerProps = {
  title: string
  messages: string[]
  tone: SignalTone
}

export const SignalBanner = ({ title, messages, tone }: SignalBannerProps) => {
  if (messages.length === 0) {
    return null
  }

  return (
    <BannerCard tone={tone}>
      <BannerTitleRow>
        <BannerIcon aria-hidden="true">{tone === 'caution' ? '🐷' : '🇺🇦'}</BannerIcon>
        <BannerTitle tone={tone}>{title}</BannerTitle>
      </BannerTitleRow>
      <BannerTextRow>
        {messages.map((message) => (
          <BannerText key={message} tone={tone}>
            {message}
          </BannerText>
        ))}
      </BannerTextRow>
    </BannerCard>
  )
}
