import type { SortableId, SortableItems } from '@fex-design/core/sortable/types'

/** 定位 id 在数据源中的位置；多容器时按容器顺序遍历。 */
export function findSortableIndex(items: SortableItems, id: SortableId): number {
  if (Array.isArray(items)) return items.indexOf(id)

  for (const list of Object.values(items)) {
    const index = list.indexOf(id)
    if (index >= 0) return index
  }

  return -1
}
