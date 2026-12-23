import { sortableClassName } from '@fex-design/components-styles/sortable'
import type { SortableControllerOptions } from '@fex-design/core/sortable/create-sortable-controller'
import type {
  SortableActivation,
  SortableAxis,
  SortableDragCancelEvent,
  SortableDragEndEvent,
  SortableDragMoveEvent,
  SortableDragOverEvent,
  SortableDragStartEvent,
  SortableDropEvent,
  SortableId,
  SortableItems,
  SortableMotionOptions,
} from '@fex-design/core/sortable/types'
import { useComposedRef } from '@fex-design/react/hooks/use-composed-ref'
import { cn } from '@fex-design/utils'
import type { HTMLAttributes, ReactNode, Ref } from 'react'
import { SortableContext } from './sortable-context'
import { useSortable } from './use-sortable'

export interface SortableRootRenderState<TItems extends SortableItems> {
  items: TItems
}

export interface SortableRootProps<TItems extends SortableItems> extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'onChange' | 'onDrop' | 'onDragStart' | 'onDragEnd' | 'onDragOver'
> {
  items: TItems
  axis?: SortableAxis
  containerId?: string
  /** 允许触发拖拽的区域集合，默认 `['item']`。 */
  activation?: SortableActivation[]
  /** `true` 禁用全部，数组禁用指定项。 */
  disabled?: boolean | SortableId[]
  animation?: SortableMotionOptions
  canDrop?: SortableControllerOptions<TItems>['canDrop']
  onChange?: (items: TItems) => void
  onDragStart?: (event: SortableDragStartEvent<TItems>) => void
  onDragMove?: (event: SortableDragMoveEvent<TItems>) => void
  onDragOver?: (event: SortableDragOverEvent<TItems>) => void
  onDrop?: (event: SortableDropEvent<TItems>) => void
  onDragEnd?: (event: SortableDragEndEvent<TItems>) => void
  onDragCancel?: (event: SortableDragCancelEvent<TItems>) => void
  ref?: Ref<HTMLDivElement>
  children: ReactNode | ((state: SortableRootRenderState<TItems>) => ReactNode)
}

export function SortableRoot<TItems extends SortableItems>({
  items,
  axis,
  containerId = 'default',
  activation,
  disabled,
  animation,
  canDrop,
  onChange,
  onDragStart,
  onDragMove,
  onDragOver,
  onDrop,
  onDragEnd,
  onDragCancel,
  className,
  children,
  style,
  ref,
  ...props
}: SortableRootProps<TItems>) {
  const sortable = useSortable({
    items,
    axis,
    activation,
    disabled,
    animation,
    canDrop,
    onChange,
    onDragStart,
    onDragMove,
    onDragOver,
    onDrop,
    onDragEnd,
    onDragCancel,
  })
  const rootProps = sortable.getContainerProps(containerId)
  const composedRef = useComposedRef<HTMLDivElement>(rootProps.ref, ref)

  return (
    <SortableContext value={sortable}>
      <div
        {...props}
        {...rootProps}
        ref={composedRef}
        className={cn(sortableClassName, className)}
        data-sortable-activation={activation && !activation.includes('item') ? 'handle' : 'item'}
        style={style}
      >
        {typeof children === 'function'
          ? children({ items: sortable.previewItems as TItems })
          : children}
      </div>
    </SortableContext>
  )
}
