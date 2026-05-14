import { useEffect, useEffectEvent, useRef, useState } from 'react'

const OST_VOLUME = 0.38

type UseSoundtrackOptions = {
  persistedMuted?: boolean | null
  onMutedChange: (muted: boolean) => void
}

export const useSoundtrack = ({ persistedMuted, onMutedChange }: UseSoundtrackOptions) => {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [localMuted, setLocalMuted] = useState(false)
  const effectiveMuted = typeof persistedMuted === 'boolean' ? persistedMuted : localMuted

  useEffect(() => {
    const audio = audioRef.current

    if (!audio) {
      return
    }

    audio.loop = true
    audio.preload = 'none'
    audio.volume = OST_VOLUME
    audio.muted = effectiveMuted
  }, [effectiveMuted])

  const playAfterInteraction = useEffectEvent(async () => {
    const audio = audioRef.current

    if (!audio || effectiveMuted) {
      return
    }

    try {
      await audio.play()
    } catch {
      // Browser autoplay policy blocks audio until the user opts in.
    }
  })

  useEffect(() => {
    const audio = audioRef.current

    if (!audio || effectiveMuted) {
      return
    }

    void audio.play().catch(() => {
      // Browser autoplay policy blocks audio until the user opts in.
    })
  }, [effectiveMuted])

  useEffect(() => {
    window.addEventListener('pointerdown', playAfterInteraction, { passive: true })
    window.addEventListener('keydown', playAfterInteraction)
    window.addEventListener('touchstart', playAfterInteraction, { passive: true })

    return () => {
      window.removeEventListener('pointerdown', playAfterInteraction)
      window.removeEventListener('keydown', playAfterInteraction)
      window.removeEventListener('touchstart', playAfterInteraction)
    }
  }, [])

  const toggleMuted = async () => {
    const audio = audioRef.current

    if (!audio) {
      return
    }

    const nextMuted = !effectiveMuted
    setLocalMuted(nextMuted)
    onMutedChange(nextMuted)
    audio.muted = nextMuted

    if (!nextMuted) {
      try {
        await audio.play()
      } catch {
        // Browser autoplay policy blocks audio until the user opts in.
      }
    }
  }

  return {
    audioRef,
    effectiveMuted,
    toggleMuted,
  }
}
