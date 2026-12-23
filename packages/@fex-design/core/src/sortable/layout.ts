import { getSettledRect } from './element-rect'
import type { SortableRect } from './geometry'

/**
 * 拖拽开始时冻结的布局。
 *
 * 命中判定必须基于稳定几何：换位动画期间元素带着 FLIP 位移补偿，实时矩形
 * 会漂移，判定阈值随之在临界点反复横跳，表现为来回疯狂交换。
 *
 * 键为 `${containerId}:${id}`，与 controller 的元素注册表保持一致。
 */
export interface SortableLayout {
  /** 拖拽开始时各元素的稳定矩形。 */
  rects: Map<string, SortableRect>
}

/**
 * 采集当前布局快照。
 *
 * 元素矩形取「去掉动画位移后的布局位置」：拖拽开始瞬间 DOM 往往还带着上一
 * 次换位的动画补偿，直接读实时矩形会把动画中间态当成布局。
 */
export function captureLayout(elements: Iterable<[string, HTMLElement]>): SortableLayout {
  const rects = new Map<string, SortableRect>()

  for (const [key, element] of elements) {
    rects.set(key, getSettledRect(element))
  }

  return { rects }
}
