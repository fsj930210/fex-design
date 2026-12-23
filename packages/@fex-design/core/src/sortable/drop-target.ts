import { moveSortableItem, swapSortableItems } from './containers'
import {
  getMainAxisCenter,
  getMainAxisEnd,
  getMainAxisStart,
  offsetRect,
  type SortableRect,
} from './geometry'
import type { SortableLayout } from './layout'
import type { SortableAxis, SortableId, SortablePoint, SortableReorderMode } from './types'

export interface ResolveDropTargetInput {
  /** 拖拽开始时冻结的布局：命中判定只读这份快照。 */
  layout: SortableLayout
  /** 已提交顺序：拖拽期间不变，是推导预览的唯一基准。 */
  sourceItems: Record<string, SortableId[]>
  activeId: SortableId
  activeContainerId: string
  /** 指针所在容器。 */
  containerId: string
  /** 被拖项在拖拽开始时的矩形。 */
  activeRect: SortableRect
  /** 指针相对拖拽起点的位移。 */
  dragOffset: SortablePoint
  axis: SortableAxis | undefined
  reorderMode: SortableReorderMode
}

export interface ResolvedDropTarget {
  /**
   * 命中目标：被拖列前缘已经越过的、拖拽方向上最后那一列。
   * 同容器还没有越过任何目标时为 null；跨容器落到空容器时回落到被拖项自身。
   */
  overId: SortableId | null
  /** 目标在已提交顺序中的下标；跨容器时是目标容器的插入下标。 */
  overIndex: number
  /** 目标所在容器。 */
  overContainerId: string
  /** 命中后的预览顺序。 */
  items: Record<string, SortableId[]>
}

/**
 * 判定落点：被拖列的前缘越过目标列的中线。
 *
 * 为什么不是「重叠比例」：
 * - 重叠比例非单调。被拖列经过目标时覆盖率先升后降，窄列经过宽列时甚至永远
 *   到不了阈值，落点会反复丢失又找回，表现为来回疯狂交换；
 * - 阈值取目标自身尺寸还算合理，但取被拖列尺寸就完全失真。
 *
 * 为什么不是「中心越过」：
 * - 被拖列的中心要走到目标中心才越线，等于整列盖住目标才触发，比用户看到的
 *   「已经压过去了」晚得多。
 *
 * 前缘越中线恰好是「盖住目标的一半」：触发点明确、随拖拽方向单调、且与被拖列
 * 自身宽度无关。判定基于拖拽开始时冻结的布局，换位动画期间的位移已被扣除，
 * 同一个指针位置永远得到同一个结果，预览是拖拽位置的纯函数。
 */
export function resolveDropTarget(input: ResolveDropTargetInput): ResolvedDropTarget {
  const {
    layout,
    sourceItems,
    activeId,
    activeContainerId,
    containerId,
    activeRect,
    dragOffset,
    axis,
    reorderMode,
  } = input

  const targetList = sourceItems[containerId] ?? []
  const activeIndex = containerId === activeContainerId ? targetList.indexOf(activeId) : -1

  if (activeIndex < 0) {
    return resolveCrossContainer({
      layout,
      sourceItems,
      activeId,
      activeContainerId,
      containerId,
      targetList,
      activeRect,
      dragOffset,
      axis,
    })
  }

  // 被拖项的当前矩形：起点矩形加上指针位移，与用户看到的浮层位置一致。
  const originRect = layout.rects.get(layoutKey(activeContainerId, activeId)) ?? activeRect
  const currentRect = offsetRect(originRect, dragOffset)
  const delta = getMainAxisOffset(dragOffset, axis)

  // 落点只在拖拽方向上找：向左拖只看左边的列，向右拖只看右边的列。
  // 方向决定候选集，越过的目标因此随拖拽单向推进，不会来回跳。
  const backward = delta < 0
  const candidates = backward
    ? targetList.slice(0, activeIndex)
    : targetList.slice(activeIndex + 1)
  const candidateBase = backward ? 0 : activeIndex + 1

  let overId: SortableId | null = null
  let overIndex = -1
  let overCenter = 0

  if (delta !== 0) {
    for (const [offset, id] of candidates.entries()) {
      const rect = layout.rects.get(layoutKey(containerId, id))
      if (!rect) continue

      const center = getMainAxisCenter(rect, axis)
      // 前沿越过中线才算到达：向前拖看后沿，向后拖看前沿。
      // 前后沿都按主轴取：垂直排序时必须用上下边，用左右边判定根本不成立。
      const passed = backward
        ? center >= getMainAxisStart(currentRect, axis)
        : center <= getMainAxisEnd(currentRect, axis)
      if (!passed) continue

      // 取最后越过的那一列：左拖取中心最小的，右拖取中心最大的。
      if (overId === null || (backward ? center < overCenter : center > overCenter)) {
        overId = id
        overIndex = candidateBase + offset
        overCenter = center
      }
    }
  }

  if (overId === null) {
    // 还没越过任何目标：顺序保持不变，落点就是被拖项自己。
    return {
      overId: null,
      overIndex: activeIndex,
      overContainerId: containerId,
      items: sourceItems,
    }
  }

  const from = { containerId, index: activeIndex }
  const to = { containerId, index: overIndex }

  // insert：active 落到落点的位置，其余顺移。
  // swap：active 与落点直接交换位置，其余不动。
  const items =
    reorderMode === 'swap'
      ? swapSortableItems(sourceItems, from, to)
      : moveSortableItem(sourceItems, from, to)

  return { overId, overIndex, overContainerId: containerId, items }
}

/**
 * 跨容器：按被拖项中心落在目标容器哪一侧来插入。
 *
 * swap 语义在跨容器时回退为插入，因为插入点可能没有对应的目标元素可换。
 */
function resolveCrossContainer(input: {
  layout: SortableLayout
  sourceItems: Record<string, SortableId[]>
  activeId: SortableId
  activeContainerId: string
  containerId: string
  targetList: SortableId[]
  activeRect: SortableRect
  dragOffset: SortablePoint
  axis: SortableAxis | undefined
}): ResolvedDropTarget {
  const {
    layout,
    sourceItems,
    activeId,
    activeContainerId,
    containerId,
    targetList,
    activeRect,
    dragOffset,
    axis,
  } = input

  const originRect = layout.rects.get(layoutKey(activeContainerId, activeId)) ?? activeRect
  const virtualCenter = getMainAxisCenter(offsetRect(originRect, dragOffset), axis)

  let insertIndex = 0
  for (const id of targetList) {
    const rect = layout.rects.get(layoutKey(containerId, id))
    if (!rect) continue
    if (getMainAxisCenter(rect, axis) < virtualCenter) insertIndex += 1
  }

  const fromIndex = sourceItems[activeContainerId]?.indexOf(activeId) ?? -1
  const items =
    fromIndex < 0
      ? sourceItems
      : moveSortableItem(
          sourceItems,
          { containerId: activeContainerId, index: fromIndex },
          { containerId, index: insertIndex },
        )

  // 插入点没有对应元素时（空容器或插到末尾），回落到被拖项自身作为落点引用。
  const overId = targetList[insertIndex] ?? targetList[insertIndex - 1] ?? activeId

  return { overId, overIndex: insertIndex, overContainerId: containerId, items }
}

/** 主轴位移：axis 为 'x' 时取水平位移，其余情况取垂直位移。 */
function getMainAxisOffset(dragOffset: SortablePoint, axis: SortableAxis | undefined) {
  return axis === 'x' ? dragOffset.x : dragOffset.y
}

function layoutKey(containerId: string, id: SortableId) {
  return `${containerId}:${id}`
}
