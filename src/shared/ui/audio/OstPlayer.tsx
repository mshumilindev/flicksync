import VolumeOffRoundedIcon from '@mui/icons-material/VolumeOffRounded'
import VolumeUpRoundedIcon from '@mui/icons-material/VolumeUpRounded'
import IconButton from '@mui/material/IconButton'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import ostSrc from '@/assets/ost.wav'
import { Tooltip } from '@/shared/ui/Tooltip'

const OST_VOLUME = 0.38
const STORAGE_KEY_MUTED = 'flicksync.ost.muted'

const getInitialMuted = () => {
  if (typeof window === 'undefined') {
    return false
  }

  return window.localStorage.getItem(STORAGE_KEY_MUTED) === 'true'
}

export const OstPlayer = () => {
  const { t } = useTranslation()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [isMuted, setIsMuted] = useState<boolean>(getInitialMuted)

  useEffect(() => {
    const audio = audioRef.current

    if (!audio) {
      return
    }

    audio.loop = true
    audio.preload = 'none'
    audio.volume = OST_VOLUME
    audio.muted = isMuted
  }, [isMuted])

  useEffect(() => {
    const audio = audioRef.current

    if (!audio) {
      return
    }

    audio.muted = isMuted
  }, [isMuted])

  useEffect(() => {
    const audio = audioRef.current

    if (!audio || isMuted) {
      return
    }

    void audio.play().catch(() => {
      // autoplay policy
    })
  }, [isMuted])

  useEffect(() => {
    const handleFirstInteraction = async () => {
      const audio = audioRef.current

      if (!audio || isMuted) {
        return
      }

      try {
        await audio.play()
      } catch {
        // autoplay policy
      }
    }

    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true })
    window.addEventListener('keydown', handleFirstInteraction)
    window.addEventListener('touchstart', handleFirstInteraction, { passive: true })

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction)
      window.removeEventListener('keydown', handleFirstInteraction)
      window.removeEventListener('touchstart', handleFirstInteraction)
    }
  }, [isMuted])

  const handleToggleMute = async () => {
    const audio = audioRef.current

    if (!audio) {
      return
    }

    const nextMuted = !isMuted
    setIsMuted(nextMuted)
    window.localStorage.setItem(STORAGE_KEY_MUTED, String(nextMuted))
    audio.muted = nextMuted

    if (!nextMuted) {
      try {
        await audio.play()
      } catch {
        // autoplay policy
      }
    }
  }

  return (
    <>
      <audio ref={audioRef} src={ostSrc} loop preload="none" playsInline />

      <Tooltip title={t(isMuted ? 'audio.unmute' : 'audio.mute')}>
        <IconButton
          onClick={() => {
            void handleToggleMute()
          }}
          aria-label={t(isMuted ? 'audio.unmute' : 'audio.mute')}
          sx={{
            position: 'fixed',
            top: 20,
            right: 20,
            zIndex: 20,
            width: 44,
            height: 44,
            color: 'rgba(255,255,255,0.92)',
            background:
              'radial-gradient(circle at 30% 30%, rgba(255,122,26,0.24), rgba(124,70,255,0.12) 45%, rgba(9,13,20,0.78) 100%)',
            border: '1px solid rgba(255,255,255,0.1)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            boxShadow:
              '0 10px 30px rgba(0,0,0,0.32), 0 0 24px rgba(124,70,255,0.08), inset 0 1px 0 rgba(255,255,255,0.06)',
            '&:hover': {
              background:
                'radial-gradient(circle at 30% 30%, rgba(255,122,26,0.32), rgba(124,70,255,0.16) 45%, rgba(12,16,24,0.9) 100%)',
            },
          }}
        >
          {isMuted ? <VolumeOffRoundedIcon /> : <VolumeUpRoundedIcon />}
        </IconButton>
      </Tooltip>
    </>
  )
}
