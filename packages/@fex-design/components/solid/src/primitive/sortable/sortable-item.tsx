import { sortableItemClassName } from '@fex-design/components-styles/sortable'
import type { SortableId } from '@fex-design/core/sortable/types'
import { cn } from '@fex-design/utils'
import { splitProps } from 'solid-js'
import type { JSX } from 'solid-js'
import { useSortableContext } from './sortable-context'
import { mergeSortableStyle } from './sortable-style'

export interface SortableItemProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'> {
  id: SortableId
  containerId?: string | undefined
  children?: JSX.Element
}

export function SortableItem(props: SortableItemProps) {
  const [local, rest] = splitProps(props, ['id', 'containerId', 'class', 'style', 'children'])
  const sortable = useSortableContext()
  const containerId = () => local.containerId ?? 'default'

  return (
    <div
      {...rest}
      {...sortable.getItemProps(local.id, containerId())}
      class={cn(sortableItemClassName, local.class)}
      data-active={sortable.getItemState(local.id).active || undefined}
      data-dragging={sortable.getItemState(local.id).dragging || undefined}
      style={mergeSortableStyle(local.style, sortable.getItemStyle(local.id))}
    >
      {local.children}
    </div>
  )
}
