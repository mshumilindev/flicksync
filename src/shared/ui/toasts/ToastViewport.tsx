import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import BookmarkRoundedIcon from '@mui/icons-material/BookmarkRounded'
import BlockRoundedIcon from '@mui/icons-material/BlockRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded'
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded'
import RssFeedRoundedIcon from '@mui/icons-material/RssFeedRounded'
import SportsEsportsRoundedIcon from '@mui/icons-material/SportsEsportsRounded'
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded'
import TheaterComedyRoundedIcon from '@mui/icons-material/TheaterComedyRounded'
import { Box, IconButton, Typography } from '@mui/material'
import { useEffect } from 'react'

import { useToastStore } from '@/lib/store/toastStore'

const TOAST_TIMEOUT_MS = 4200

const toastIconByType = {
  success: <CheckCircleRoundedIcon fontSize="small" />,
  error: <ErrorRoundedIcon fontSize="small" />,
  follow: <RssFeedRoundedIcon fontSize="small" />,
  wishlist: <BookmarkRoundedIcon fontSize="small" />,
  watched: <TaskAltRoundedIcon fontSize="small" />,
  played: <SportsEsportsRoundedIcon fontSize="small" />,
  abandoned: <BlockRoundedIcon fontSize="small" />,
  rewatch: <ReplayRoundedIcon fontSize="small" />,
  actor: <TheaterComedyRoundedIcon fontSize="small" />,
} as const

export const ToastViewport = () => {
  const items = useToastStore((state) => state.items)
  const remove = useToastStore((state) => state.remove)

  useEffect(() => {
    if (items.length === 0) {
      return
    }

    const timeouts = items.map((item) =>
      window.setTimeout(() => {
        remove(item.id)
      }, TOAST_TIMEOUT_MS),
    )

    return () => {
      timeouts.forEach((timeoutId) => {
        window.clearTimeout(timeoutId)
      })
    }
  }, [items, remove])

  if (items.length === 0) {
    return null
  }

  return (
    <Box
      sx={{
        position: 'fixed',
        right: 20,
        bottom: 20,
        zIndex: 1800,
        display: 'grid',
        gap: 1.25,
        width: 'min(360px, calc(100vw - 32px))',
        pointerEvents: 'none',
      }}
    >
      {items.map((item) => (
        <Box
          key={item.id}
          sx={{
            display: 'grid',
            gridTemplateColumns: 'auto 1fr auto',
            gap: 1,
            alignItems: 'start',
            px: 1.75,
            py: 1.5,
            borderRadius: '20px',
            pointerEvents: 'auto',
            color: item.tone === 'success' ? '#defbe7' : '#ffe6e4',
            border:
              item.tone === 'success'
                ? '1px solid rgba(83, 214, 127, 0.38)'
                : '1px solid rgba(255, 110, 110, 0.34)',
            background:
              item.tone === 'success'
                ? 'linear-gradient(180deg, rgba(22,60,34,0.96) 0%, rgba(16,42,25,0.98) 100%)'
                : 'linear-gradient(180deg, rgba(68,22,22,0.96) 0%, rgba(48,16,16,0.98) 100%)',
            boxShadow:
              item.tone === 'success'
                ? '0 20px 40px rgba(6, 18, 10, 0.34), 0 0 28px rgba(48, 201, 99, 0.18)'
                : '0 20px 40px rgba(24, 8, 8, 0.34), 0 0 28px rgba(255, 92, 92, 0.16)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
          }}
        >
          <Box
            sx={{
              mt: 0.15,
              width: 28,
              height: 28,
              display: 'grid',
              placeItems: 'center',
              borderRadius: '999px',
              color: 'inherit',
              background:
                item.tone === 'success'
                  ? 'rgba(97, 223, 142, 0.16)'
                  : 'rgba(255, 126, 126, 0.14)',
            }}
          >
            {toastIconByType[item.icon ?? (item.tone === 'success' ? 'success' : 'error')]}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            {item.title ? (
              <Typography
                sx={{
                  fontSize: '0.92rem',
                  lineHeight: 1.25,
                  fontWeight: 800,
                  color: 'inherit',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.title}
              </Typography>
            ) : null}
            <Typography
              sx={{
                mt: item.title ? 0.35 : 0,
                fontSize: '0.8rem',
                lineHeight: 1.45,
                fontWeight: 600,
                color: 'rgba(255,255,255,0.82)',
              }}
            >
              {item.message}
            </Typography>
          </Box>
          <IconButton
            size="small"
            onClick={() => {
              remove(item.id)
            }}
            sx={{
              mt: '-2px',
              color: 'inherit',
              background: 'rgba(255,255,255,0.05)',
            }}
            aria-label="Close notification"
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Box>
      ))}
    </Box>
  )
}
