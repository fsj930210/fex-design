import type { SortableMotionRegistry } from './motion'
import type { SortableControllerSnapshot, SortableId } from './types'

/** 浮层要盖在所有内容之上，同时不参与布局。 */
export const SORTABLE_OVERLAY_Z_INDEX = '2147483647'

/**
 * 被拖项原位的弱化程度。
 *
 * 表头与表体用同一个值，原位看起来是同一块「投影」，不会出现表头还在、
 * 表体整块空白的感觉。
 */
const ACTIVE_PLACEHOLDER_OPACITY = 0.35

/**
 * 被拖项的原位占位样式。
 *
 * 固定宽高避免布局塌陷，半透明让用户看清原位；过渡关掉，避免占位跟着 FLIP 抖动。
 */
export function activeItemStyle(snapshot: SortableControllerSnapshot) {
  return {
    width: toPx(snapshot.activeRect?.width),
    height: toPx(snapshot.activeRect?.height),
    minWidth: toPx(snapshot.activeRect?.width),
    minHeight: toPx(snapshot.activeRect?.height),
    boxSizing: 'border-box',
    flexShrink: 0,
    opacity: ACTIVE_PLACEHOLDER_OPACITY,
    transition: 'none',
  } as const
}

/** 原 item 的样式：被拖项走占位样式，其余项走 FLIP 位移动画。 */
export function itemStyle(
  id: SortableId,
  snapshot: SortableControllerSnapshot,
  motion: SortableMotionRegistry,
) {
  if (snapshot.activeId === id && snapshot.dragging) {
    return activeItemStyle(snapshot)
  }

  return motion.getStyle(id)
}

/**
 * 原 item 的附属元素（表体单元格等）的样式。
 *
 * 被拖项的附属元素与表头同属一块投影：留在原位、同样弱化，不参与 FLIP 位移。
 * 用 `visibility: hidden` 藏起来会在表体留下整块空白，看起来像数据丢了。
 */
export function motionStyle(
  id: SortableId,
  snapshot: SortableControllerSnapshot,
  motion: SortableMotionRegistry,
) {
  if (snapshot.activeId === id && snapshot.dragging) {
    return { opacity: ACTIVE_PLACEHOLDER_OPACITY, transition: 'none' } as const
  }

  return motion.getStyle(id)
}

/**
 * 浮层样式：只含定位与交互，不含背景、阴影、圆角等视觉。
 * 视觉由 components-styles 的 sortableOverlayClassName 承担，避免两处样式源。
 */
export function overlayStyle(snapshot: SortableControllerSnapshot) {
  if (!snapshot.activeRect || !snapshot.dragging) {
    return { display: 'none' } as const
  }

  return {
    position: 'fixed',
    top: toPx(snapshot.activeRect.top),
    left: toPx(snapshot.activeRect.left),
    width: toPx(snapshot.activeRect.width),
    height: toPx(snapshot.activeRect.height),
    transform: `translate3d(${snapshot.dragOffset.x}px, ${snapshot.dragOffset.y}px, 0)`,
    pointerEvents: 'none',
    zIndex: SORTABLE_OVERLAY_Z_INDEX,
    willChange: 'transform',
    visibility: 'visible',
  } as const
}

function toPx(value: number | undefined) {
  return value === undefined ? undefined : `${value}px`
}
