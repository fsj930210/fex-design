import { getContext } from 'svelte'

export interface TableScrollToOptions {
  top?: number
  left?: number
  behavior?: ScrollBehavior
}

export interface TableScrollContextValue {
  /** 真正滚动的那一层元素（`ScrollbarViewport`），挂载后才有值。 */
  element: HTMLDivElement | null
  /** 命令式滚动到某个位置；视口还没挂载时是空操作。 */
  scrollTo: (options: TableScrollToOptions) => void
}

/**
 * `TableRoot` / `TableViewport` 把自己的滚动视口（真正滚动的那一层 div）发布给内部件。
 * Svelte 侧用 `setContext/getContext`；值对象带 getter 读取 `$state` 里的元素，
 * 所以消费方在 `$derived` 或模板里读 `element` 能跟随挂载时机更新。
 */
export const tableScrollKey = Symbol('TableScroll')

/** 读取最近的 `TableRoot` / `TableViewport` 滚动视口；不在其中或非组件初始化期时为 `null`。 */
export function useTableScrollViewport(): TableScrollContextValue | null {
  return getContext<TableScrollContextValue | undefined>(tableScrollKey) ?? null
}
