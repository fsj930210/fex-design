import { sortableItemClassName } from '@fex-design/components-styles/sortable'
import type { SortableId } from '@fex-design/core/sortable/types'
import { useComposedRef } from '@fex-design/react/hooks/use-composed-ref'
import { cn } from '@fex-design/utils'
import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from 'react'
import { useSortableContext } from './sortable-context'

type DataAttributes = {
  [key: `data-${string}`]: string | undefined
}

export interface SortableItemState {
  active: boolean
  dragging: boolean
}

export interface SortableItemRenderProps extends HTMLAttributes<HTMLDivElement>, DataAttributes {
  ref?: Ref<HTMLDivElement>
  style: CSSProperties
}

export interface SortableItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  id: SortableId
  containerId?: string
  ref?: Ref<HTMLDivElement>
  children?:
    | ReactNode
    | ((state: { props: SortableItemRenderProps; state: SortableItemState }) => ReactNode)
}

export function SortableItem({
  id,
  containerId = 'default',
  className,
  children,
  style,
  ref,
  ...props
}: SortableItemProps) {
  const sortable = useSortableContext()
  const itemProps = sortable.getItemProps(id, containerId)
  const composedRef = useComposedRef<HTMLDivElement>(itemProps.ref, ref)
  const state = sortable.getItemState(id)
  // 行为属性：注册、几何、状态钩子；外观类只在默认壳里加，函数式子项由调用方决定行元素。
  const behaviorProps: SortableItemRenderProps = {
    ...props,
    ...itemProps,
    ref: composedRef,
    className,
    'data-active': state.active ? 'true' : undefined,
    'data-dragging': state.dragging ? 'true' : undefined,
    style: { ...style, ...itemProps.style },
  }

  if (typeof children === 'function') {
    return children({ props: behaviorProps, state })
  }

  return (
    <div {...behaviorProps} className={cn(sortableItemClassName, className)}>
      {children}
    </div>
  )
}
