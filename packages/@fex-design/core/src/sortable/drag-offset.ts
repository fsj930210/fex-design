import type { SortableAxis, SortablePoint } from './types'

/** 指针移动超过该距离才进入 dragging，避免 click 抖动被识别成拖拽。 */
export const POINTER_ACTIVATION_DISTANCE = 4

export interface DragOffsetInput {
  axis: SortableAxis | undefined
  start: SortablePoint
  clientX: number
  clientY: number
}

/**
 * 指针相对拖拽起点的位移。
 *
 * 限定了主轴：横向排序时纵向位移归零，浮层不会因为手抖而上下飘。
 */
export function getDragOffset(input: DragOffsetInput): SortablePoint {
  const { axis, start, clientX, clientY } = input
  return {
    x: axis === 'y' ? 0 : clientX - start.x,
    y: axis === 'x' ? 0 : clientY - start.y,
  }
}

/**
 * 是否已越过激活距离。
 *
 * 距离按主轴算；没有指定主轴时用实际位移的模长。
 */
export function hasPassedActivationDistance(
  axis: SortableAxis | undefined,
  dragOffset: SortablePoint,
) {
  const distance =
    axis === 'x'
      ? Math.abs(dragOffset.x)
      : axis === 'y'
        ? Math.abs(dragOffset.y)
        : Math.hypot(dragOffset.x, dragOffset.y)
  return distance >= POINTER_ACTIVATION_DISTANCE
}
