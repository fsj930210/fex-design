import { createContext, useContext } from 'solid-js'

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
 * `TableRoot` 把自己的滚动视口（真正滚动的那一层 div，不是外壳、也不是 `<table>`）发布给内部件。
 *
 * 滚动相关的行为必须拿到这一层元素：虚拟化要读 `scrollTop`，行吸顶要算「相对视口」的偏移。
 * 外壳高度由滚动视口决定，`<table>` 的 `scrollTop` 恒为 0，拿错一层时虚拟列表会一直停在第一屏。
 *
 * 发布的是**元素本身**而不是 ref 对象：Solid 的 ref 回调在元素挂载时触发，用 signal 发布后
 * 消费方读取 `element` 时自动建立依赖，挂载后无需额外渲染即可拿到真实元素。
 */
export const TableScrollContext = createContext<TableScrollContextValue | null>(null)

/** 读取最近的 `TableRoot` / `TableViewport` 滚动视口；不在其中时为 `null`。 */
export function useTableScrollViewport(): TableScrollContextValue | null {
  return useContext(TableScrollContext)
}
