import { badgeRootClassName } from '@fex-design/components-styles/badge'
import { cn } from '@fex-design/utils'
import type { JSX } from 'solid-js'
import { splitProps } from 'solid-js'

export type BadgeContainerProps = JSX.HTMLAttributes<HTMLSpanElement>

export function BadgeContainer(props: BadgeContainerProps) {
  const [local, rest] = splitProps(props, ['class', 'children'])
  return (
    <span {...rest} data-slot="badge-root" class={cn(badgeRootClassName, local.class)}>
      {local.children}
    </span>
  )
}
