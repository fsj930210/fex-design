import type { Snippet } from 'svelte'
import type { HTMLAttributes } from 'svelte/elements'

/** 虚拟表体的命令式入口。虚拟化下不能直接改 `scrollTop`，必须走 virtualizer 才不会被下一帧纠正。 */
export interface TableVirtualBodyHandle {
  scrollToIndex: (
    index: number,
    options?: { align?: 'start' | 'center' | 'end' | 'auto'; behavior?: ScrollBehavior },
  ) => void
  /** 当前渲染的行区间（闭区间），排查「滚到底少一行」这类问题用。 */
  getVisibleRange: () => { start: number; end: number }
}

export interface TableVirtualBodyProps<TRow>
  extends Omit<HTMLAttributes<HTMLTableSectionElement>, 'children' | 'class'> {
  /** 要虚拟化的行，通常直接传 `table.getRowModel().rows`。 */
  items: readonly TRow[]
  /** 渲染列数，用于上下占位行的 `colSpan`；传 `getTableOrderedLeafColumns(table).length`。 */
  columnCount: number
  /**
   * 单行高度，默认 40px（与 `td` 的 `h-10` 一致）。行高不统一时传函数按 index 返回，
   * 函数必须是纯计算：给不出真实高度时虚拟列表会错位，宁可把 `overscan` 调大一点。
   */
  estimateSize?: number | ((index: number) => number) | undefined
  /** 视口外预渲染的行数，默认 6。快速滚动时先看到占位再看到内容就是它太小。 */
  overscan?: number | undefined
  getItemKey?: ((index: number, item: TRow) => string | number) | undefined
  class?: string | undefined | null
  children: Snippet<[TRow, number]>
}
