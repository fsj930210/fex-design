import {
  DEFAULT_SORTABLE_CONTAINER_ID,
  findSortableLocation,
  moveSortableItem,
  normalizeSortableItems,
  restoreSortableItems,
} from './containers'
import type {
  SortableDragLocation,
  SortableId,
  SortableItems,
  SortableLocation,
} from './types'

/**
 * 保持输入形态的移动：传数组回数组，传 record 回 record。
 * 参考 dnd-kit 的 arrayMove，但额外支持多容器。
 *
 * ```ts
 * onDrop={({ items, active, over }) => setItems(moveSortableItems(items, active, over))}
 * ```
 */
export function moveSortableItems<TItems extends SortableItems>(
  items: TItems,
  from: SortableLocation,
  to: SortableLocation,
): TItems {
  const moved = moveSortableItem(normalizeSortableItems(items), from, to)
  return restoreSortableItems(items, moved)
}

/** 读取某个 item 在数据源中的位置；找不到返回 null。 */
export function sortableIndex(
  items: SortableItems,
  id: SortableId,
): SortableDragLocation | null {
  const location = findSortableLocation(normalizeSortableItems(items), id)
  return location ? { id, containerId: location.containerId, index: location.index } : null
}

export { DEFAULT_SORTABLE_CONTAINER_ID }
