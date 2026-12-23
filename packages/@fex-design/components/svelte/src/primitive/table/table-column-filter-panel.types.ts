import type { Component, Snippet } from 'svelte'
import type { Column, RowData, TableFeatures } from '@tanstack/svelte-table'

export type TableColumnFilterType = 'radio-select' | 'checkbox-select' | 'input' | 'custom'

export interface TableColumnFilterOption {
  value: string | number
  label: string | Snippet
  disabled?: boolean
}

export interface TableColumnFilterPopupProps<TFeatures extends TableFeatures = TableFeatures> {
  column: Column<TFeatures, any>
  value: unknown
  onChange: (value: unknown) => void
  /** 主动收起筛选浮层；自定义面板操作完成后可调用。 */
  close: () => void
  meta: TableColumnFilterMeta<TFeatures>
}

/**
 * 自定义筛选弹层。Svelte 侧用组件表达 React 的 render 函数：
 * 传入一个组件，面板用 `column / value / onChange / meta` 作为 props 渲染它。
 */
export type TableColumnFilterPopupComponent<TFeatures extends TableFeatures = TableFeatures> =
  Component<TableColumnFilterPopupProps<TFeatures>>

export interface TableColumnFilterMeta<TFeatures extends TableFeatures = TableFeatures> {
  type: TableColumnFilterType
  queryKey?: string
  defaultValue?: unknown
  filterIcon?: string | Snippet
  options?: readonly TableColumnFilterOption[]
  popup?: TableColumnFilterPopupComponent<TFeatures> | undefined
}

declare module '@tanstack/table-core' {
  interface ColumnMeta<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
    TValue extends CellData = CellData,
  > {
    filter?: TableColumnFilterMeta<TFeatures>
  }
}

import type { CellData } from '@tanstack/svelte-table'

/** 每个部位 className 与 style 成对提供，样式全部可覆盖。 */
export interface TableColumnFilterPanelClassNames {
  trigger?: string
  content?: string
  input?: string
  list?: string
}

export interface TableColumnFilterPanelStyles {
  trigger?: string
  content?: string
  input?: string
  list?: string
}

export interface TableColumnFilterPanelProps<TFeatures extends TableFeatures = TableFeatures> {
  column: Column<TFeatures, any>
  trigger?: string | Snippet
  classNames?: TableColumnFilterPanelClassNames
  styles?: TableColumnFilterPanelStyles
  placement?: 'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight'
}
