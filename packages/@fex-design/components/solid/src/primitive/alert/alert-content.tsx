import { alertContentClassName } from '@fex-design/components-styles/alert'
import { cn } from '@fex-design/utils'
import type { JSX, ParentProps } from 'solid-js'
import { splitProps } from 'solid-js'

export type AlertContentProps = ParentProps<JSX.HTMLAttributes<HTMLDivElement>>

export function AlertContent(props: AlertContentProps) {
  const [local, rest] = splitProps(props, ['class', 'children'])
  return (
    <div {...rest} data-slot="alert-content" class={cn(alertContentClassName, local.class)}>
      {local.children}
    </div>
  )
}
