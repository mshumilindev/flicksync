import { useState, type ReactNode } from 'react'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import { Box, Drawer, Typography } from '@mui/material'

import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { backdropFallbackAfter } from '@/shared/ui/images/fallbackStyles'

type InfoDrawerProps = {
  open: boolean
  onClose: () => void
  title: string
  description: string
  imageUrl?: string | null
  eyebrow?: string | null
  ctaLabel?: string | null
  onCtaClick?: (() => void) | null
  children?: ReactNode
}

export const InfoDrawer = ({
  open,
  onClose,
  title,
  description,
  imageUrl,
  eyebrow,
  ctaLabel,
  onCtaClick,
  children,
}: InfoDrawerProps) => {
  const [resolvedImage, setResolvedImage] = useState<{
    url: string
    orientation: 'landscape' | 'portrait'
  } | null>(null)
  const isPortraitImage = resolvedImage?.url === imageUrl && resolvedImage?.orientation === 'portrait'

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: 'min(520px, 100vw)',
            p: 2,
            background: 'rgba(5, 8, 13, 0.92)',
            backdropFilter: 'blur(18px)',
            color: 'rgba(232,236,243,0.92)',
            borderLeft: '1px solid rgba(255,255,255,0.08)',
          },
        },
      }}
    >
      <Card sx={{ p: 2.5, height: '100%' }}>
        {imageUrl ? (
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              height: isPortraitImage ? 'min(72vh, 720px)' : 'auto',
              aspectRatio: isPortraitImage ? 'auto' : '16 / 9',
              borderRadius: '20px',
              overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.08)',
              background: 'rgba(255,255,255,0.03)',
            }}
          >
            {isPortraitImage ? (
              <>
                <Box
                  component="img"
                  src={imageUrl}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: 'blur(18px)',
                    transform: 'scale(1.08)',
                    opacity: 0.92,
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(180deg, rgba(5,8,13,0.08) 0%, rgba(5,8,13,0.28) 100%)',
                  }}
                />
              </>
            ) : null}
            <Box
              component="img"
              src={imageUrl}
              alt={title}
              loading="lazy"
              onLoad={(event) => {
                const image = event.currentTarget
                setResolvedImage({
                  url: image.currentSrc || image.src,
                  orientation: image.naturalHeight > image.naturalWidth ? 'portrait' : 'landscape',
                })
              }}
              sx={{
                position: 'relative',
                zIndex: 1,
                width: '100%',
                height: isPortraitImage ? '100%' : 'auto',
                aspectRatio: isPortraitImage ? 'auto' : '16 / 9',
                objectFit: isPortraitImage ? 'contain' : 'cover',
              }}
            />
          </Box>
        ) : (
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              aspectRatio: '16 / 9',
              borderRadius: '20px',
              border: '1px solid rgba(255,255,255,0.08)',
              background:
                'radial-gradient(circle at top, rgba(255,122,26,0.22) 0%, rgba(255,122,26,0) 36%), linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.014) 100%)',
              '&::after': backdropFallbackAfter,
            }}
          />
        )}

        {eyebrow ? (
          <Typography
            sx={{
              mt: 2.5,
              fontSize: '0.78rem',
              lineHeight: 1.2,
              fontWeight: 800,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.52)',
            }}
          >
            {eyebrow}
          </Typography>
        ) : null}

        <Typography
          sx={{
            mt: 1,
            fontSize: 'clamp(1.6rem, 4vw, 2.4rem)',
            lineHeight: 1,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            color: 'rgba(248,250,252,0.96)',
          }}
        >
          {title}
        </Typography>

        <Typography
          sx={{
            mt: 2,
            fontSize: '0.96rem',
            lineHeight: 1.7,
            color: 'rgba(232,236,243,0.78)',
            whiteSpace: 'pre-wrap',
          }}
        >
          {description}
        </Typography>

        {children ? <Box sx={{ mt: 2, display: 'grid', gap: 1.25 }}>{children}</Box> : null}

        {ctaLabel && onCtaClick ? (
          <Button
            variant="outlined"
            endIcon={<ChevronRightRoundedIcon />}
            onClick={onCtaClick}
            sx={{ mt: 3, alignSelf: 'start', width: 'auto' }}
          >
            {ctaLabel}
          </Button>
        ) : null}
      </Card>
    </Drawer>
  )
}
