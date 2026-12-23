import type { SortableControllerSnapshot, SortableId } from './types'

/**
 * 拖拽结束后的快照复位。
 *
 * 拖拽期间快照里带着 active / over / 位移 / 预览顺序，结束后这些都要清空，
 * 让绑定层回到「没有拖拽」的常态。
 */
export function resetSortableSnapshot(
  snapshot: SortableControllerSnapshot,
  sourceItems: Record<string, SortableId[]>,
): SortableControllerSnapshot {
  return {
    ...snapshot,
    activeId: null,
    activeContainerId: null,
    overId: null,
    overContainerId: null,
    dragging: false,
    activeRect: null,
    dragOffset: { x: 0, y: 0 },
    items: sourceItems,
  }
}
