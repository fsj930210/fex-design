export type {
  ColumnDef,
  RowData,
  TableFeatures,
  SvelteTable,
  SortingState,
  ColumnFiltersState,
  ColumnVisibilityState,
  ColumnOrderState,
  ColumnSizingState,
  ColumnResizingState,
  ColumnPinningState,
  RowPinningState,
  RowSelectionState,
  ExpandedState,
  GroupingState,
  PaginationState,
  CellSelectionState,
  HeaderContext,
  OnChangeFn,
} from '@fex-design/svelte/primitive/table'


/** Table UI 公开入口：数据驱动的单个 Table + 独立导出的 TableColumnsPanel。
 * TanStack 符号（useTable / tableFeatures / ColumnDef 等）一律从 @tanstack/svelte-table 导入，
 * 本入口不重导出。Table 组件自身渲染整个表格（含 tr/th/td），不导出表格结构部件。 */
export { default as Table } from './table.svelte'

export {
  useTable,
  defaultFeatureSet,
  defaultTableFeatures,
} from '@fex-design/svelte/primitive/table'
export type {
  UseTableOptions,
  SpecialColumnConfig,
  SpecialColumnPosition,
} from '@fex-design/svelte/primitive/table'

export { TableColumnsPanel } from '@fex-design/svelte/primitive/table'
export type { TableColumnsPanelProps } from '@fex-design/svelte/primitive/table'

export { FlexRender, renderComponent } from '@fex-design/svelte/primitive/table'

export type {
  TableProps,
  TableClassNames,
  TableStyles,
  TableSemanticPart,
  TablePaginationOptions,
  TableVirtualOptions,
  TableFooterCell,
  TableFooterConfig,
  TableHandle,
  TableScrollPosition,
  TableCellAttrs,
  TableHeadAttrs,
  TableContextMenuOptions,
  DragLifecycle,
  ColumnDragConfig,
  RowDragConfig,
} from './table-types'

// 调用方在 ColumnDef.header / cell 里组合用的控件与列工厂；Primitive 自有符号，门面重导出。
export { useSortable } from '@fex-design/svelte/primitive/sortable'
export type { UseSortableOptions } from '@fex-design/svelte/primitive/sortable'

export {
  createSelectionColumn,
  createExpandColumn,
  createRowNumberColumn,
  getTableColumnPinStyles,
  getTableOrderedLeafColumns,
  getTableLeafColumns,
  getTableVisibleCells,
  getTableHeaderLeafColumns,
  getTableRowIndentStyle,
  TableColumnSortButton,
  TableColumnFilterTrigger,
  TableColumnFilterPanel,
  TableColumnResizeHandle,
  TableColumnContextMenu,
  TableColumnMenu,
  TableColumnMenuContent,
} from '@fex-design/svelte/primitive/table'

export type {
  TableColumnAlign,
  SelectionColumnOptions,
  SelectionRowInfo,
  SelectionCheckboxProps,
  TableSelectionColumnConfig,
  ExpandColumnOptions,
  TableExpandColumnConfig,
  RowNumberColumnOptions,
  TableScrollOptions,
  TableStickyOptions,
  TableLoadingProps,
  TableColumnSortButtonProps,
  TableSortState,
  TableColumnContextMenuItem,
  TableColumnContextMenuCustomItem,
  TableColumnContextMenuProps,
  TableColumnMenuProps,
  TableColumnMenuContentProps,
  TableColumnMenuItem,
  TableColumnMenuAction,
  TableColumnMenuActionContext,
  TableColumnMenuActionKey,
  TableColumnFilterTriggerProps,
  TableColumnFilterPanelProps,
  TableColumnFilterPanelClassNames,
  TableColumnFilterPanelStyles,
  TableColumnFilterMeta,
  TableColumnFilterOption,
  TableColumnFilterType,
  TablePinPosition,
  TableRowIndentOptions,
} from '@fex-design/svelte/primitive/table'
