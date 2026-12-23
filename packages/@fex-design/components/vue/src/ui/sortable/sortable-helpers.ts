import type { SortableId, SortableItems } from '@fex-design/core/sortable/types'
import type { SortableRegionConfig } from './types'

/** 未显式配置区域时按对象 items 的键生成。 */
export function resolveSortableRegions(
  regions: SortableRegionConfig[] | undefined,
  items: SortableItems,
): SortableRegionConfig[] {
  if (regions) return regions
  if (Array.isArray(items)) return []
  return Object.keys(items).map((containerId) => ({ containerId }))
}

export function sortableRegionRows(items: SortableItems, containerId: string): string[] {
  if (Array.isArray(items)) return []
  return items[containerId] ?? []
}

/** 定位 id 在数据源中的位置；多容器时按容器顺序遍历。 */
export function findSortableIndex(items: SortableItems, id: SortableId): number {
  if (Array.isArray(items)) return items.indexOf(id)

  for (const list of Object.values(items)) {
    const index = list.indexOf(id)
    if (index >= 0) return index
  }

  return -1
}
