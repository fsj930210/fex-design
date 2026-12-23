import { cn } from '@fex-design/utils'
import type { JSX } from 'solid-js'
import { splitProps } from 'solid-js'

export type BadgeRibbonContentProps = JSX.HTMLAttributes<HTMLDivElement>

export function BadgeRibbonContent(props: BadgeRibbonContentProps) {
  const [local, rest] = splitProps(props, ['class', 'children'])
  return (
    <div {...rest} data-slot="badge-ribbon-content" class={cn(local.class)}>
      {local.children}
    </div>
  )
}
