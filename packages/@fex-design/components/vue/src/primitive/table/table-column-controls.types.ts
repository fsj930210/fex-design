import type { Column, TableFeatures } from '@tanstack/vue-table'
import type { StyleValue, VNodeChild } from 'vue'

type ColumnLike<TFeatures extends TableFeatures> = Column<TFeatures, any>

export type TableSortDirection = 'asc' | 'desc'

/** 传给 `icon` 渲染函数的当前排序状态。 */
export type TableSortState = { sorted: 'none' | TableSortDirection }

export interface TableColumnSortButtonProps<TFeatures extends TableFeatures> {
  column: ColumnLike<TFeatures>
  class?: string
  style?: StyleValue
  /**
   * 图标出口，二选一：
   * - 传对象：按 none / asc / desc 三态各给一个节点，缺省态回落内置箭头；
   * - 传函数：拿 `TableSortState` 自行渲染（例如同一个 icon 靠高亮表达状态）。
   * 不传时用内置箭头。
   */
  icon?:
    | { none?: VNodeChild; asc?: VNodeChild; desc?: VNodeChild }
    | ((state: TableSortState) => VNodeChild)
}

export interface TableColumnFilterTriggerProps<TFeatures extends TableFeatures> {
  column: ColumnLike<TFeatures>
  class?: string
  style?: StyleValue
  icon?: VNodeChild
  onOpen?: (column: ColumnLike<TFeatures>) => void
}
