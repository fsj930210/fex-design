import { cn } from '@fex-design/utils'
import type { ComponentProps } from 'react'

export type BadgeRibbonContentProps = ComponentProps<'div'>

export function BadgeRibbonContent({ className, ...props }: BadgeRibbonContentProps) {
  return <div data-slot="badge-ribbon-content" className={cn(className)} {...props} />
}
