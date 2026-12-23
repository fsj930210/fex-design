import { badgeRootClassName } from '@fex-design/components-styles/badge'
import { cn } from '@fex-design/utils'
import type { ComponentProps } from 'react'

export type BadgeContainerProps = ComponentProps<'span'>

export function BadgeContainer({ className, ...props }: BadgeContainerProps) {
  return (
    <span data-slot="badge-root" className={cn(badgeRootClassName, className)} {...props} />
  )
}
