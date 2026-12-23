import { cn } from '@fex-design/utils'
import type { JSX } from 'solid-js'
import { splitProps } from 'solid-js'

export type BadgeContentProps = JSX.HTMLAttributes<HTMLSpanElement>

export function BadgeContent(props: BadgeContentProps) {
  const [local, rest] = splitProps(props, ['class', 'children'])
  return (
    <span {...rest} data-slot="badge-content" class={cn(local.class)}>
      {local.children}
    </span>
  )
}
