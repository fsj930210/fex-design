import type { JSX } from 'solid-js'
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

/** 合并用户 style 与结构化部件样式；用户值优先。入参宽收（上下文/props 的 style 可能松散类型）。 */
export function mergeSortableStyle(user: unknown, part: unknown): JSX.CSSProperties | string {
  if (!user) return part as JSX.CSSProperties | string
  if (!part) return user as JSX.CSSProperties | string
  if (typeof user === 'string' || typeof part === 'string') {
    return [user, part].filter(Boolean).join(';')
  }
  return {
    ...(part as Record<string, unknown>),
    ...(user as Record<string, unknown>),
  } as JSX.CSSProperties
}
