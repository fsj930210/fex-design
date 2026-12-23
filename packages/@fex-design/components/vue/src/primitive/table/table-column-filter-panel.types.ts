import type { CellData, Column, RowData, TableFeatures } from '@tanstack/vue-table'
import type { StyleValue, VNodeChild } from 'vue'

export type TableColumnFilterType = 'radio-select' | 'checkbox-select' | 'input' | 'custom'

export interface TableColumnFilterOption {
  value: string | number
  label: VNodeChild
  disabled?: boolean
}

export interface TableColumnFilterPopupProps<TFeatures extends TableFeatures> {
  column: Column<TFeatures, any>
  value: unknown
  onChange: (value: unknown) => void
  /** 主动收起筛选浮层；自定义面板操作完成后可调用。 */
  close: () => void
  meta: TableColumnFilterMeta<TFeatures>
}

export interface TableColumnFilterMeta<TFeatures extends TableFeatures = TableFeatures> {
  type: TableColumnFilterType
  queryKey?: string
  defaultValue?: unknown
  filterIcon?: VNodeChild
  options?: readonly TableColumnFilterOption[]
  popup?: (props: TableColumnFilterPopupProps<TFeatures>) => VNodeChild
}

declare module '@tanstack/table-core' {
  interface ColumnMeta<
    TFeatures extends TableFeatures,
    TData extends RowData,
    TValue extends CellData = CellData,
  > {
    filter?: TableColumnFilterMeta<TFeatures>
  }
}

/** 每个部位 className 与 style 成对提供，样式全部可覆盖。 */
export interface TableColumnFilterPanelClassNames {
  trigger?: string
  content?: string
  input?: string
  list?: string
}

export interface TableColumnFilterPanelStyles {
  trigger?: StyleValue
  content?: StyleValue
  input?: StyleValue
  list?: StyleValue
}

export interface TableColumnFilterPanelProps<TFeatures extends TableFeatures> {
  column: Column<TFeatures, any>
  trigger?: VNodeChild
  classNames?: TableColumnFilterPanelClassNames
  styles?: TableColumnFilterPanelStyles
  placement?: 'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight'
}
