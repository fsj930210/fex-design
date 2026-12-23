import { alertContentClassName } from '@fex-design/components-styles/alert'
import { cn } from '@fex-design/utils'
import type { ComponentProps } from 'react'

export type AlertContentProps = ComponentProps<'div'>

export function AlertContent({ className, ...props }: AlertContentProps) {
  return <div data-slot="alert-content" className={cn(alertContentClassName, className)} {...props} />
}
