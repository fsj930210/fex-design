import type { Snippet } from 'svelte'
import type { Column, TableFeatures } from '@tanstack/svelte-table'

export type TableSortDirection = 'asc' | 'desc'

/** 传给 `icon` 渲染 snippet 的当前排序状态。 */
export type TableSortState = { sorted: 'none' | TableSortDirection }

/** 静态图标节点：字符串直接渲染，snippet 自定义节点。 */
export type TableColumnControlNode = string | Snippet

export interface TableColumnSortButtonProps<TFeatures extends TableFeatures = TableFeatures> {
  column: Column<TFeatures, any>
  class?: string | undefined | null
  style?: string | undefined | null
  /**
   * 图标出口，二选一：
   * - 传对象：按 none / asc / desc 三态各给一个节点，缺省态回落内置箭头；
   * - 传 snippet（接收 `TableSortState`）：自行渲染（例如同一个 icon 靠高亮表达状态）。
   * 不传时用内置箭头。
   */
  icon?:
    | {
        none?: TableColumnControlNode | undefined
        asc?: TableColumnControlNode | undefined
        desc?: TableColumnControlNode | undefined
      }
    | Snippet<[TableSortState]>
    | undefined
}

export interface TableColumnFilterTriggerProps<TFeatures extends TableFeatures = TableFeatures> {
  column: Column<TFeatures, any>
  class?: string | undefined | null
  style?: string | undefined | null
  icon?: TableColumnControlNode | undefined
  onOpen?: (column: Column<TFeatures, any>) => void
}
