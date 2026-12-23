import type { SortableId } from '@fex-design/core/sortable/types'
import { SortableItem } from '@fex-design/react/primitive/sortable'
import { useSortableUiContext } from './sortable-context'

export interface SortableRowProps {
  id: SortableId
  index: number
  containerId?: string
}

/** 行内容：直接使用 renderItem 的产出，行与浮层共用同一份；把手由调用方在内容里放置。 */
export function SortableRowContent({ id, index }: Omit<SortableRowProps, 'containerId'>) {
  const { renderItem } = useSortableUiContext()

  return <>{renderItem(id, { index })}</>
}

/** 一行：组合 Primitive SortableItem，内容由 SortableRowContent 提供。 */
export function SortableRow({ id, index, containerId }: SortableRowProps) {
  const { classNames, styles } = useSortableUiContext()

  return (
    <SortableItem
      id={id}
      {...(containerId === undefined ? {} : { containerId })}
      className={classNames?.item}
      style={styles?.item}
    >
      <SortableRowContent id={id} index={index} />
    </SortableItem>
  )
}
