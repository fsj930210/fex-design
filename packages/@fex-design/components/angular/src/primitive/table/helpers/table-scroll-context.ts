import { inject, InjectionToken, type Signal } from '@angular/core'

export interface TableScrollToOptions {
  top?: number
  left?: number
  behavior?: ScrollBehavior
}

export interface TableScrollContextValue {
  /** 真正滚动的那一层元素（`ScrollbarViewport`），挂载后才有值。 */
  element: Signal<HTMLDivElement | null>
  /** 命令式滚动到某个位置；视口还没挂载时是空操作。 */
  scrollTo: (options: TableScrollToOptions) => void
}

/**
 * `TableRoot` 把自己的滚动视口（真正滚动的那一层 div，不是外壳、也不是 `<table>`）发布给内部件。
 *
 * 滚动相关的行为必须拿到这一层元素：虚拟化要读 `scrollTop`，行吸顶要算「相对视口」的偏移。
 * 外壳高度由滚动视口决定，`<table>` 的 `scrollTop` 恒为 0，拿错一层时虚拟列表会一直停在第一屏。
 *
 * 这里用 signal 发布元素本身：视口挂载后 signal 变更，消费方（虚拟化 options factory）
 * 会自动重跑，不需要猜首帧时序。
 */
export const TABLE_SCROLL_CONTEXT = new InjectionToken<TableScrollContextValue>(
  'TableScrollContext',
)

/** 读取最近的 `TableRoot` / `TableViewport` 滚动视口；不在其中时为 `null`。 */
export function useTableScrollViewport(): TableScrollContextValue | null {
  return inject(TABLE_SCROLL_CONTEXT, { optional: true })
}
