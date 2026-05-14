import type { ReactNode } from 'react'
import AndroidRoundedIcon from '@mui/icons-material/AndroidRounded'
import DesktopWindowsRoundedIcon from '@mui/icons-material/DesktopWindowsRounded'
import LaptopMacRoundedIcon from '@mui/icons-material/LaptopMacRounded'
import PhoneIphoneRoundedIcon from '@mui/icons-material/PhoneIphoneRounded'
import SportsEsportsRoundedIcon from '@mui/icons-material/SportsEsportsRounded'
import TerminalRoundedIcon from '@mui/icons-material/TerminalRounded'
import { Box, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'

import type { GamePlatform } from '@/features/discover/types'

const Row = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '6px',
  alignItems: 'center',
})

const Badge = styled(Box)({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
  minHeight: '24px',
  padding: '0 8px',
  borderRadius: '999px',
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.08)',
  color: 'rgba(248,250,252,0.86)',
})

const Label = styled(Typography)({
  fontSize: '0.68rem',
  lineHeight: 1,
  fontWeight: 800,
  letterSpacing: '0.04em',
})

const config: Record<
  GamePlatform,
  { label: string; icon: ReactNode }
> = {
  pc: { label: 'PC', icon: <DesktopWindowsRoundedIcon sx={{ fontSize: 14 }} /> },
  playstation: { label: 'PS', icon: <SportsEsportsRoundedIcon sx={{ fontSize: 14 }} /> },
  xbox: { label: 'XB', icon: <SportsEsportsRoundedIcon sx={{ fontSize: 14 }} /> },
  nintendo: { label: 'NS', icon: <SportsEsportsRoundedIcon sx={{ fontSize: 14 }} /> },
  ios: { label: 'iOS', icon: <PhoneIphoneRoundedIcon sx={{ fontSize: 14 }} /> },
  android: { label: 'Android', icon: <AndroidRoundedIcon sx={{ fontSize: 14 }} /> },
  mac: { label: 'Mac', icon: <LaptopMacRoundedIcon sx={{ fontSize: 14 }} /> },
  linux: { label: 'Linux', icon: <TerminalRoundedIcon sx={{ fontSize: 14 }} /> },
}

type GamePlatformBadgesProps = {
  platforms: GamePlatform[]
}

export const GamePlatformBadges = ({ platforms }: GamePlatformBadgesProps) => {
  if (platforms.length === 0) {
    return null
  }

  return (
    <Row>
      {platforms.map((platform) => (
        <Badge key={platform}>
          {config[platform].icon}
          <Label>{config[platform].label}</Label>
        </Badge>
      ))}
    </Row>
  )
}
