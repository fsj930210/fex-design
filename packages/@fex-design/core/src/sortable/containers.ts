import type { SortableId, SortableItems, SortableLocation } from './types'
import { arrayMove } from './array-move'

/**
 * 交换两个位置的元素：active 落到 over 的原索引，over 回到 active 的原索引。
 * 同容器时就是一次 arraySwap；跨容器时两个容器各取回对方的那一项。
 */
export function swapSortableItems(
  items: Record<string, SortableId[]>,
  from: SortableLocation,
  to: SortableLocation,
): Record<string, SortableId[]> {
  const sourceItems = items[from.containerId]
  const targetItems = items[to.containerId]
  if (!sourceItems || !targetItems || !sourceItems[from.index]) {
    return items
  }
  if (from.containerId === to.containerId) {
    if (sourceItems[to.index] === undefined) return items
    const next = [...sourceItems]
    ;[next[from.index], next[to.index]] = [next[to.index]!, next[from.index]!]
    return { ...items, [from.containerId]: next }
  }
  // 跨容器交换需要目标位置已有元素；插入式回退由调用方处理。
  if (targetItems[to.index] === undefined) return items
  const nextSource = [...sourceItems]
  const nextTarget = [...targetItems]
  ;[nextSource[from.index], nextTarget[to.index]] = [
    nextTarget[to.index]!,
    nextSource[from.index]!,
  ]
  return { ...items, [from.containerId]: nextSource, [to.containerId]: nextTarget }
}

export const DEFAULT_SORTABLE_CONTAINER_ID = 'default'

export function normalizeSortableItems(items: SortableItems | undefined | null): Record<string, SortableId[]> {
  // Angular 在 required input 赋值前就要创建 controller，这里允许空输入。
  if (!items) {
    return { [DEFAULT_SORTABLE_CONTAINER_ID]: [] }
  }

  if (Array.isArray(items)) {
    return { [DEFAULT_SORTABLE_CONTAINER_ID]: [...items] }
  }

  return Object.fromEntries(
    Object.entries(items).map(([containerId, value]) => [containerId, [...value]]),
  )
}

export function restoreSortableItems<TItems extends SortableItems>(
  original: TItems | undefined | null,
  normalized: Record<string, SortableId[]>,
): TItems {
  if (!original) {
    return [...(normalized[DEFAULT_SORTABLE_CONTAINER_ID] ?? [])] as TItems
  }

  if (Array.isArray(original)) {
    return [...(normalized[DEFAULT_SORTABLE_CONTAINER_ID] ?? [])] as TItems
  }

  return Object.fromEntries(
    Object.keys(original).map((containerId) => [containerId, [...(normalized[containerId] ?? [])]]),
  ) as TItems
}

export function findSortableLocation(
  items: Record<string, SortableId[]>,
  itemId: SortableId,
): SortableLocation | null {
  for (const [containerId, containerItems] of Object.entries(items)) {
    const index = containerItems.indexOf(itemId)
    if (index >= 0) {
      return { containerId, index }
    }
  }

  return null
}

/**
 * 比较两份顺序是否完全一致。
 *
 * 预览顺序每次都从已提交顺序重新推导，而不是在上一份预览上叠加；判断「顺序有没有
 * 变」必须比较内容而不是引用，否则每帧都会误判成变化并重启动画。
 */
export function isSameSortableItems(
  a: Record<string, SortableId[]>,
  b: Record<string, SortableId[]>,
): boolean {
  const keys = Object.keys(a)
  if (keys.length !== Object.keys(b).length) return false

  return keys.every((key) => {
    const left = a[key] ?? []
    const right = b[key] ?? []
    return left.length === right.length && left.every((id, index) => id === right[index])
  })
}

export function moveSortableItem(
  items: Record<string, SortableId[]>,
  from: SortableLocation,
  to: SortableLocation,
): Record<string, SortableId[]> {
  const next = Object.fromEntries(
    Object.entries(items).map(([containerId, containerItems]) => [
      containerId,
      [...containerItems],
    ]),
  )

  const sourceItems = next[from.containerId]
  const targetItems = next[to.containerId]
  if (!sourceItems || !targetItems) {
    return items
  }

  if (from.containerId === to.containerId) {
    next[from.containerId] = arrayMove(sourceItems, from.index, to.index)
    return next
  }

  const [moved] = sourceItems.splice(from.index, 1)
  if (!moved) {
    return items
  }

  targetItems.splice(Math.max(0, Math.min(to.index, targetItems.length)), 0, moved)

  return next
}
