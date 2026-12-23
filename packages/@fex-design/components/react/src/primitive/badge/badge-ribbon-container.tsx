import { badgeRibbonRootClassName } from '@fex-design/components-styles/badge'
import { cn } from '@fex-design/utils'
import type { ComponentProps } from 'react'

export type BadgeRibbonContainerProps = ComponentProps<'div'>

export function BadgeRibbonContainer({ className, ...props }: BadgeRibbonContainerProps) {
  return (
    <div data-slot="badge-ribbon-root" className={cn(badgeRibbonRootClassName, className)} {...props} />
  )
}
