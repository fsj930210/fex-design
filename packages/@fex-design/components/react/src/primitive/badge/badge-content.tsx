import { cn } from '@fex-design/utils'
import type { ComponentProps } from 'react'

export type BadgeContentProps = ComponentProps<'span'>

export function BadgeContent({ className, ...props }: BadgeContentProps) {
  return <span data-slot="badge-content" className={cn(className)} {...props} />
}
