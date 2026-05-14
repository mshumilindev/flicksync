import type { ReactNode } from 'react'

import { ActionButton } from '@/pages/details/DetailsPage.styles'
import { Tooltip } from '@/shared/ui/Tooltip'

type DetailsShortcutButtonProps = {
  title: string
  onClick: () => void
  children: ReactNode
}

export const DetailsShortcutButton = ({
  title,
  onClick,
  children,
}: DetailsShortcutButtonProps) => {
  return (
    <Tooltip title={title}>
      <ActionButton onClick={onClick}>{children}</ActionButton>
    </Tooltip>
  )
}
