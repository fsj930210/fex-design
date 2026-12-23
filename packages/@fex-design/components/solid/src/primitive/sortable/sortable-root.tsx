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
import { cn } from '@fex-design/utils'
import { createMemo, splitProps } from 'solid-js'
import type { JSX } from 'solid-js'
import { createSortable } from './create-sortable'
import { SortableContext } from './sortable-context'

export interface SortableRootProps<TItems extends SortableItems> extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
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
  children?: JSX.Element | ((state: { items: TItems }) => JSX.Element)
}

export function SortableRoot<TItems extends SortableItems>(props: SortableRootProps<TItems>) {
  const [local, rest] = splitProps(props, [
    'items',
    'axis',
    'containerId',
    'activation',
    'disabled',
    'animation',
    'canDrop',
    'onChange',
    'onDragStart',
    'onDragMove',
    'onDragOver',
    'onDrop',
    'onDragEnd',
    'onDragCancel',
    'class',
    'children',
  ])

  const createOptions = (): SortableControllerOptions<TItems> => ({
    items: local.items,
    ...(local.axis === undefined ? {} : { axis: local.axis }),
    ...(local.activation === undefined ? {} : { activation: local.activation }),
    ...(local.disabled === undefined ? {} : { disabled: local.disabled }),
    ...(local.animation === undefined ? {} : { animation: local.animation }),
    ...(local.canDrop === undefined ? {} : { canDrop: local.canDrop }),
    onChange: (items) => local.onChange?.(items),
    onDragStart: (event) => local.onDragStart?.(event),
    onDragMove: (event) => local.onDragMove?.(event),
    onDragOver: (event) => local.onDragOver?.(event),
    onDrop: (event) => local.onDrop?.(event),
    onDragEnd: (event) => local.onDragEnd?.(event),
    onDragCancel: (event) => local.onDragCancel?.(event),
  })

  const sortable = createSortable<TItems>(createOptions)
  const containerId = () => local.containerId ?? 'default'

  return (
    <SortableContext.Provider value={sortable}>
      <div
        {...rest}
        {...sortable.getContainerProps(containerId())}
        class={cn(sortableClassName, local.class)}
        data-sortable-activation={
          local.activation && !local.activation.includes('item') ? 'handle' : 'item'
        }
      >
        <SortableRootContent
          items={() => sortable.previewItems() as TItems}
          render={local.children}
        />
      </div>
    </SortableContext.Provider>
  )
}

function SortableRootContent<TItems>(props: {
  items: () => TItems
  render: JSX.Element | ((state: { items: TItems }) => JSX.Element) | undefined
}) {
  const rendered = createMemo(() => {
    const render = props.render
    if (typeof render !== 'function') return render
    return render({ items: props.items() })
  })

  return <>{rendered()}</>
}
