import type { RectLike, SortableAxis, SortablePoint } from './types'

/** 排序命中使用的矩形，右/下边界预先算好，避免每帧重复相加。 */
export interface SortableRect {
  left: number
  top: number
  right: number
  bottom: number
  width: number
  height: number
}

export function toRect(rect: RectLike): SortableRect {
  return {
    left: rect.left,
    top: rect.top,
    right: rect.left + rect.width,
    bottom: rect.top + rect.height,
    width: rect.width,
    height: rect.height,
  }
}

export function offsetRect(rect: SortableRect, point: SortablePoint): SortableRect {
  return {
    left: rect.left + point.x,
    top: rect.top + point.y,
    right: rect.right + point.x,
    bottom: rect.bottom + point.y,
    width: rect.width,
    height: rect.height,
  }
}

export function isPointInside(rect: SortableRect, x: number, y: number) {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
}

/**
 * 主轴中心：axis 为 'x' 时取水平中心，其余情况取垂直中心。
 */
export function getMainAxisCenter(rect: SortableRect, axis: SortableAxis | undefined) {
  return axis === 'x' ? rect.left + rect.width / 2 : rect.top + rect.height / 2
}

/**
 * 主轴前沿：axis 为 'x' 时取左边缘，其余情况取上边缘。
 *
 * 命中判定比较的是「被拖项的前沿越过目标中线」，前沿必须取主轴方向的那条边：
 * 垂直排序时用左右边会拿整个列表的同一列坐标去比，判定完全不成立。
 */
export function getMainAxisStart(rect: SortableRect, axis: SortableAxis | undefined) {
  return axis === 'x' ? rect.left : rect.top
}

/** 主轴后沿：axis 为 'x' 时取右边缘，其余情况取下边缘。 */
export function getMainAxisEnd(rect: SortableRect, axis: SortableAxis | undefined) {
  return axis === 'x' ? rect.right : rect.bottom
}
