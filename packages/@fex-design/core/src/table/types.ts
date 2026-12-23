import type { FilterFn, RowData, SortFn, TableFeatures } from '@tanstack/table-core'

type BivariantCallback<TFunction> = TFunction extends (...args: infer TArguments) => infer TResult
  ? { bivarianceHack(...args: TArguments): TResult }['bivarianceHack']
  : never

type DataTableFilterFn<TFeatures extends TableFeatures, TData extends RowData> = BivariantCallback<
  FilterFn<TFeatures, TData>
> &
  Pick<FilterFn<TFeatures, TData>, 'autoRemove' | 'resolveDataValue' | 'resolveFilterValue'>

type DataTableSortFn<TFeatures extends TableFeatures, TData extends RowData> = BivariantCallback<
  SortFn<TFeatures, TData>
> &
  Pick<SortFn<TFeatures, TData>, 'resolveDataValue'>

export interface DataTableColumnSpan {
  colSpan?: number
  rowSpan?: number
  /** 单元格被合并覆盖时不渲染。 */
  hidden?: boolean
}

export interface DataTableColumnMeta<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> {
  /** Presence means this column is filtered locally. Absence means remote filtering. */
  filterFn?: DataTableFilterFn<TFeatures, TData>
  /** Presence means this column is sorted locally. Absence means remote sorting. */
  sortFn?: DataTableSortFn<TFeatures, TData>
  align?: 'left' | 'center' | 'right'
  headerClassName?: string
  cellClassName?: string
  /** 表头单元格跨列/跨行/隐藏；正文单元格的动态合并走 onCell 返回 colSpan/rowSpan/hidden。 */
  span?: DataTableColumnSpan
  /**
   * tree 缩进锚点标记（px/层）：由展开列工厂按 `expanded.indent` 配置写入，
   * 五框架 UI 渲染层据此给该列与第一个数据列按 `row.depth` 施加缩进。false 表示该列不缩进。
   */
  treeIndent?: number | false
}
