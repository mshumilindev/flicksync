import MuiTooltip from '@mui/material/Tooltip'
import type { TooltipProps } from '@mui/material/Tooltip'
import type { ReactElement } from 'react'
import { useEffect, useRef, useState } from 'react'

type AppTooltipProps = Omit<TooltipProps, 'children'> & {
  children: ReactElement
}

export const Tooltip = ({ children, title, ...props }: AppTooltipProps) => {
  const triggerRef = useRef<HTMLSpanElement | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) {
      return
    }

    const close = () => {
      setOpen(false)
    }

    const handleMouseMove = (event: MouseEvent) => {
      const node = triggerRef.current

      if (!node) {
        close()
        return
      }

      const rect = node.getBoundingClientRect()
      const isInside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom

      if (!isInside) {
        close()
      }
    }

    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    window.addEventListener('mousemove', handleMouseMove, true)

    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      window.removeEventListener('mousemove', handleMouseMove, true)
    }
  }, [open])

  return (
    <MuiTooltip
      {...props}
      title={title}
      open={Boolean(title) && open}
      disableInteractive
      enterDelay={120}
      enterNextDelay={0}
      leaveDelay={0}
      enterTouchDelay={0}
      leaveTouchDelay={0}
      slotProps={{
        ...(props.slotProps ?? {}),
        popper: {
          keepMounted: false,
          ...(props.slotProps?.popper ?? {}),
        },
      }}
      onClose={() => {
        setOpen(false)
      }}
    >
      <span
        ref={triggerRef}
        style={{ display: 'inline-flex', maxWidth: '100%' }}
        onMouseEnter={() => {
          setOpen(true)
        }}
        onMouseLeave={() => {
          setOpen(false)
        }}
        onFocus={() => {
          setOpen(true)
        }}
        onBlur={() => {
          setOpen(false)
        }}
      >
        {children}
      </span>
    </MuiTooltip>
  )
}
