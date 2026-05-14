import { useCallback } from 'react'
import MuiButton from '@mui/material/Button'
import type { ButtonProps } from '@mui/material/Button'
import type {
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from 'react'

type GlowButtonProps = ButtonProps & {
  glow?: boolean
  children: ReactNode
}

export const Button = ({
                         sx,
                         glow = true,
                         children,
                         variant = 'text',
                         onMouseEnter,
                         onMouseMove,
                         onMouseLeave,
                         ...props
                       }: GlowButtonProps) => {
  const isGlowOutlined = glow && variant === 'outlined'

  const setInteractivePosition = useCallback(
    (element: HTMLButtonElement, clientX: number) => {
      const rect = element.getBoundingClientRect()
      const relativeX = ((clientX - rect.left) / rect.width) * 100
      const clampedX = Math.max(0, Math.min(100, relativeX))

      element.style.setProperty('--button-border-x', `${clampedX}%`)
    },
    [],
  )

  const handleMouseEnter = useCallback(
    (event: ReactMouseEvent<HTMLButtonElement>) => {
      if (isGlowOutlined) {
        const element = event.currentTarget
        element.classList.add('sunrise-button--animated')
        setInteractivePosition(element, event.clientX)
      }

      onMouseEnter?.(event)
    },
    [isGlowOutlined, onMouseEnter, setInteractivePosition],
  )

  const handleMouseMove = useCallback(
    (event: ReactMouseEvent<HTMLButtonElement>) => {
      if (!isGlowOutlined) {
        onMouseMove?.(event)
        return
      }

      const element = event.currentTarget
      element.classList.remove('sunrise-button--animated')
      setInteractivePosition(element, event.clientX)

      onMouseMove?.(event)
    },
    [isGlowOutlined, onMouseMove, setInteractivePosition],
  )

  const handleMouseLeave = useCallback(
    (event: ReactMouseEvent<HTMLButtonElement>) => {
      if (isGlowOutlined) {
        const element = event.currentTarget
        element.classList.add('sunrise-button--animated')
        element.style.setProperty('--button-border-x', '50%')
      }

      onMouseLeave?.(event)
    },
    [isGlowOutlined, onMouseLeave],
  )

  return (
    <MuiButton
      disableElevation
      {...props}
      variant={variant}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={isGlowOutlined ? 'sunrise-button sunrise-button--animated' : undefined}
      sx={{
        '--button-border-x': '50%',
        position: 'relative',
        isolation: 'isolate',
        overflow: 'visible',

        minWidth: 0,
        width: '100%',
        minHeight: 'var(--button-min-height)',
        borderRadius: 'var(--button-radius)',
        px: 'var(--button-padding-x)',
        py: 'var(--button-padding-y)',

        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--button-icon-gap)',

        fontWeight: 'var(--button-font-weight)',
        fontSize: 'var(--button-font-size)',
        lineHeight: 'var(--button-line-height)',
        letterSpacing: 'var(--button-letter-spacing)',
        textTransform: 'none',

        transition: `
          background var(--motion-duration-fast) ease,
          box-shadow var(--motion-duration-fast) ease,
          color var(--motion-duration-fast) ease,
          filter var(--motion-duration-fast) ease,
          transform var(--motion-duration-fast) ease
        `,

        ...(variant === 'contained'
          ? {
            backgroundColor: 'var(--button-contained-bg)',
            color: 'var(--button-contained-color)',
            '&:hover': {
              backgroundColor: 'var(--button-contained-bg-hover)',
            },
          }
          : {}),

        ...(variant === 'outlined'
          ? {
            border: 'none',
            color: 'var(--button-outlined-color)',
            background: 'var(--button-outlined-bg)',
            backdropFilter: 'blur(var(--button-outlined-backdrop-blur))',
            WebkitBackdropFilter:
              'blur(var(--button-outlined-backdrop-blur))',
            boxShadow: 'var(--button-outlined-shadow)',

            '&::before': {
              content: '""',
              position: 'absolute',
              inset: 'calc(var(--button-rim-offset) * -1)',
              padding: 'var(--button-rim-width)',
              borderRadius:
                'calc(var(--button-radius) + var(--button-rim-offset))',
              pointerEvents: 'none',
              zIndex: 1,
              background: `
                  linear-gradient(
                    90deg,
                    rgba(255, 122, 26, 0.98) 0%,
                    rgba(255, 122, 26, 0.98) calc(var(--button-border-x) - 18%),
                    rgba(255, 170, 96, 0.99) calc(var(--button-border-x) - 8%),
                    rgba(255, 242, 224, 1) calc(var(--button-border-x) - 2%),
                    rgba(255, 255, 255, 1) var(--button-border-x),
                    rgba(255, 242, 224, 1) calc(var(--button-border-x) + 2%),
                    rgba(255, 170, 96, 0.99) calc(var(--button-border-x) + 8%),
                    rgba(255, 122, 26, 0.98) calc(var(--button-border-x) + 18%),
                    rgba(255, 122, 26, 0.98) 100%
                  )
                `,
              boxShadow: `
                  0 0 0 1px rgba(255, 194, 124, 0.16),
                  0 0 12px rgba(255, 122, 26, 0.22),
                  0 0 24px rgba(255, 122, 26, 0.10)
                `,
              WebkitMask:
                'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
            },

            '&::after': {
              content: '""',
              position: 'absolute',
              left: 'var(--button-border-x)',
              top: '50%',
              width: 'calc(100% + var(--button-flare-width-extra))',
              height: 'calc(100% + var(--button-flare-height-extra))',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
              zIndex: 0,
              borderRadius: '999px',
              background: `
                  radial-gradient(
                    ellipse var(--button-flare-core-width) var(--button-flare-core-height) at 50% 6px,
                    rgba(255, 255, 255, 0.98) 0%,
                    rgba(255, 244, 224, 0.96) 18%,
                    rgba(255, 210, 140, 0.76) 40%,
                    rgba(255, 140, 38, 0.34) 62%,
                    rgba(255, 122, 26, 0) 100%
                  ),
                  radial-gradient(
                    ellipse var(--button-flare-core-width) var(--button-flare-core-height) at 50% calc(100% - 6px),
                    rgba(255, 255, 255, 1) 0%,
                    rgba(255, 244, 224, 0.97) 18%,
                    rgba(255, 210, 140, 0.82) 40%,
                    rgba(255, 140, 38, 0.42) 62%,
                    rgba(255, 122, 26, 0) 100%
                  ),
                  radial-gradient(
                    ellipse var(--button-flare-aura-width) var(--button-flare-aura-height) at 50% 50%,
                    rgba(255, 144, 40, 0.14) 0%,
                    rgba(255, 122, 26, 0.07) 48%,
                    rgba(255, 122, 26, 0) 100%
                  )
                `,
              filter:
                'blur(var(--button-flare-master-blur)) saturate(1.08) brightness(1.04)',
            },

            '&:hover': {
              background: 'var(--button-outlined-bg-hover)',
              boxShadow: 'var(--button-outlined-shadow-hover)',
              transform: 'translateY(-1px)',

              '&::before': {
                boxShadow: `
                    0 0 0 1px rgba(255, 228, 188, 0.30),
                    0 0 22px rgba(255, 122, 26, 0.42),
                    0 0 42px rgba(255, 122, 26, 0.18)
                  `,
                background: `
                    linear-gradient(
                      90deg,
                      rgba(255, 122, 26, 1) 0%,
                      rgba(255, 122, 26, 1) calc(var(--button-border-x) - 18%),
                      rgba(255, 182, 112, 1) calc(var(--button-border-x) - 8%),
                      rgba(255, 248, 236, 1) calc(var(--button-border-x) - 2%),
                      rgba(255, 255, 255, 1) var(--button-border-x),
                      rgba(255, 248, 236, 1) calc(var(--button-border-x) + 2%),
                      rgba(255, 182, 112, 1) calc(var(--button-border-x) + 8%),
                      rgba(255, 122, 26, 1) calc(var(--button-border-x) + 18%),
                      rgba(255, 122, 26, 1) 100%
                    )
                  `,
              },

              '&::after': {
                filter:
                  'blur(var(--button-flare-master-blur)) saturate(1.18) brightness(1.18)',
              },
            },

            '&:active': {
              transform: 'translateY(0)',
              filter: 'brightness(0.985)',
            },

            '&.Mui-disabled': {
              color: 'var(--button-outlined-color-disabled)',
              background: 'var(--button-outlined-bg-disabled)',
              boxShadow: 'var(--button-outlined-shadow-disabled)',

              '&::before': {
                opacity: 0.34,
              },

              '&::after': {
                opacity: 0.12,
              },
            },
          }
          : {}),

        ...sx,
      }}
    >
      <span className="button-content">{children}</span>
    </MuiButton>
  )
}