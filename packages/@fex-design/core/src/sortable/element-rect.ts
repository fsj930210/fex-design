import { toRect, type SortableRect } from './geometry'

/**
 * 读取元素当前生效的平移量。
 *
 * FLIP 动画会给元素加一段位移把它按在旧位置，再过渡回新位置。动画期间
 * `getBoundingClientRect()` 读到的是动画中间态，直接拿它做命中判定会让阈值
 * 跟着动画漂移，表现为来回疯狂交换。
 */
export function readTranslateOffset(element: Element): { x: number; y: number } | null {
  const transform = getComputedStyle(element).transform
  if (!transform || transform === 'none') return null

  const matched = /matrix(3d)?\(([^)]+)\)/.exec(transform)
  if (!matched) return null

  const matrix = matched[2]
  if (!matrix) return null

  const values = matrix.split(',').map((value) => Number.parseFloat(value))
  if (matched[1] === '3d') return { x: values[12] ?? 0, y: values[13] ?? 0 }
  return { x: values[4] ?? 0, y: values[5] ?? 0 }
}

/** 元素在布局中的稳定位置：去掉 FLIP 动画施加的位移。 */
export function getSettledRect(element: Element): SortableRect {
  const rect = toRect(element.getBoundingClientRect())
  const offset = readTranslateOffset(element)
  if (!offset || (offset.x === 0 && offset.y === 0)) return rect

  return {
    ...rect,
    left: rect.left - offset.x,
    right: rect.right - offset.x,
    top: rect.top - offset.y,
    bottom: rect.bottom - offset.y,
  }
}
