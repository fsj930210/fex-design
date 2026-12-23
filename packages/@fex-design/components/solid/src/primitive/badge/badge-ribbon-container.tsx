import { badgeRibbonRootClassName } from '@fex-design/components-styles/badge'
import { cn } from '@fex-design/utils'
import type { JSX } from 'solid-js'
import { splitProps } from 'solid-js'

export type BadgeRibbonContainerProps = JSX.HTMLAttributes<HTMLDivElement>

export function BadgeRibbonContainer(props: BadgeRibbonContainerProps) {
  const [local, rest] = splitProps(props, ['class', 'children'])
  return (
    <div {...rest} data-slot="badge-ribbon-root" class={cn(badgeRibbonRootClassName, local.class)}>
      {local.children}
    </div>
  )
}
