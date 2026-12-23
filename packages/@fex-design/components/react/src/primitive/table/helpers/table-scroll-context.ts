import { createContext, use } from 'react'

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
 * 发布的是**元素本身**而不是 ref 对象：ref 要等 commit 才赋值，子组件首帧拿到的永远是 `null`，
 * 而且之后没人会再渲染一次；元素走 state 发布，挂载后必定带着真实元素重渲染，消费方不用猜时序。
 */
export const TableScrollContext = createContext<TableScrollContextValue | null>(null)

/** 读取最近的 `TableRoot` / `TableViewport` 滚动视口；不在其中时为 `null`。 */
export function useTableScrollViewport() {
  return use(TableScrollContext)
}
