import type { SortableId } from '@fex-design/core/sortable/types'
import { SortableItem as PrimitiveSortableItem } from '@fex-design/solid/primitive/sortable'
import { useSortableUiContext } from './sortable-context'

export interface SortableRowProps {
  id: SortableId
  index: number
  containerId?: string
}

/** 行内容：直接使用 renderItem 的产出，行与浮层共用同一份；把手由调用方在内容里放置。 */
export function SortableRowContent(props: Omit<SortableRowProps, 'containerId'>) {
  const context = useSortableUiContext()

  return <>{context.renderItem(props.id, { index: props.index })}</>
}

/** 一行：组合 Primitive SortableItem，内容由 SortableRowContent 提供。 */
export function SortableRow(props: SortableRowProps) {
  const context = useSortableUiContext()

  return (
    <PrimitiveSortableItem
      id={props.id}
      containerId={props.containerId}
      class={context.classNames?.item}
      style={context.styles?.item}
    >
      <SortableRowContent id={props.id} index={props.index} />
    </PrimitiveSortableItem>
  )
}
