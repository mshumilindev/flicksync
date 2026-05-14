import MuiCard from '@mui/material/Card'
import type { CardProps } from '@mui/material/Card'

export const Card = ({ className, sx, ...props }: CardProps) => {
  const { children, ...restProps } = props
  const mergedClassName = ['app-liquid-glass-card', className].filter(Boolean).join(' ')

  return (
    <MuiCard
      {...restProps}
      className={mergedClassName}
      sx={{
        position: 'relative',
        isolation: 'isolate',
        overflow: 'hidden',
        borderRadius: 'var(--card-radius)',
        border: '1px solid transparent',
        background: 'var(--card-bg)',
        backdropFilter: 'var(--card-backdrop-filter)',
        WebkitBackdropFilter: 'var(--card-backdrop-filter)',
        boxShadow: 'var(--card-shadow)',
        transform: 'translateZ(0)',

        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          borderRadius: 'inherit',
          background: `
            radial-gradient(
              122% 110% at 0% 0%,
              rgba(255, 122, 26, 0.18) 0%,
              rgba(255, 122, 26, 0.08) 18%,
              rgba(255, 122, 26, 0) 42%
            ),
            radial-gradient(
              112% 92% at 22% 0%,
              rgba(124, 70, 255, 0.16) 0%,
              rgba(124, 70, 255, 0.06) 22%,
              rgba(124, 70, 255, 0) 46%
            ),
            linear-gradient(
              180deg,
              rgba(255, 255, 255, 0.22) 0%,
              rgba(255, 255, 255, 0.08) 18%,
              rgba(255, 255, 255, 0.03) 38%,
              rgba(255, 255, 255, 0.015) 52%,
              rgba(255, 255, 255, 0.05) 100%
            )
          `,
          opacity: 0.05,
          mixBlendMode: 'screen',
        },

        '&::after': {
          content: '""',
          position: 'absolute',
          inset: 1,
          pointerEvents: 'none',
          zIndex: 1,
          borderRadius: 'calc(var(--card-radius) - 1px)',
          background: `
            radial-gradient(
              120% 72% at 50% 0%,
              rgba(255, 255, 255, 0.28) 0%,
              rgba(255, 255, 255, 0.12) 22%,
              rgba(255, 255, 255, 0.03) 42%,
              rgba(255, 255, 255, 0) 66%
            ),
            radial-gradient(
              140% 90% at 50% 100%,
              rgba(255, 255, 255, 0.08) 0%,
              rgba(255, 255, 255, 0.03) 28%,
              rgba(255, 255, 255, 0) 58%
            )
          `,
          opacity: 0.05,
        },

        '& > *': {
          position: 'relative',
          zIndex: 2,
        },

        ...sx,
      }}
    >
      {children}
    </MuiCard>
  )
}
