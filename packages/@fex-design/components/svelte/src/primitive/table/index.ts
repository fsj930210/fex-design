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
  ColumnPinningState,
  RowPinningState,
  RowSelectionState,
  ExpandedState,
  GroupingState,
  PaginationState,
  CellSelectionState,
  HeaderContext,
  OnChangeFn,
} from '@tanstack/svelte-table'

export { useTable, defaultFeatureSet, defaultTableFeatures } from './use-table.svelte'
// Svelte 适配器的模板渲染工具：示例与用户侧渲染自定义 cell/header 内容时使用，
// 与 React 侧 `table.FlexRender` 对应（Svelte 实例上没有 FlexRender，须显式导入）。
export { FlexRender, renderComponent } from '@tanstack/svelte-table'
export type {
  UseTableOptions,
  SpecialColumnConfig,
  SpecialColumnPosition,
} from './use-table.svelte'
export { default as TableRoot } from './table-root.svelte'
export type {
  TableLoadingProps,
  TableRootProps,
  TableScrollOptions,
  TableStickyOptions,
} from './table-root.types'
export { default as TableHeader } from './table-header.svelte'
export { default as TableBody } from './table-body.svelte'
export { default as TableFooter } from './table-footer.svelte'
export { default as TableRow } from './table-row.svelte'
export { default as TableHead } from './table-head.svelte'
export { default as TableCell } from './table-cell.svelte'
export { default as TableCaption } from './table-caption.svelte'
export type {
  TableBodyProps,
  TableCaptionProps,
  TableCellProps,
  TableFooterProps,
  TableHeadProps,
  TableHeaderProps,
  TableProps,
  TableRowProps,
} from './table-elements.types'
export type { TableColumnAlign } from './helpers/table-align'
export {
  createSelectionColumn,
  type SelectionColumnOptions,
  type SelectionRowInfo,
  type SelectionCheckboxProps,
  type TableSelectionColumnConfig,
} from './selection-column'
export {
  createExpandColumn,
  type ExpandColumnOptions,
  type TableExpandColumnConfig,
} from './expand-column'
export { createRowNumberColumn, type RowNumberColumnOptions } from './row-number-column'
export { getTableRowIndentStyle, type TableRowIndentOptions } from './helpers/table-row-indent'
export { default as TableColumnsPanel } from './table-columns-panel.svelte'
export type { TableColumnsPanelProps } from './table-columns-panel.types'
export { default as TableVirtualBody } from './table-virtual-body.svelte'
export type {
  TableVirtualBodyHandle,
  TableVirtualBodyProps,
} from './table-virtual-body.types'
export { default as TableColumnVirtualizer } from './table-column-virtualizer.svelte'
export {
  createTableColumnVirtual,
  type UseTableColumnVirtualOptions,
} from './helpers/table-column-virtual.svelte'
export { default as TableViewport } from './table-viewport.svelte'
export type { TableViewportProps } from './table-viewport.types'
export {
  getTableColumnPinStyles,
  getTableHeaderLeafColumns,
  getTableHeaderPinPosition,
  getTableHeaderPinStyles,
  type TablePinPosition,
  type TablePinnedColumnLike,
  type TablePinnedHeaderLike,
} from './helpers/table-pinning'
export {
  getTableColumnAlignClassName,
  getTableColumnEllipsis,
  getTableColumnEllipsisTitle,
  getTableLeafColumns,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  type TableColumnEllipsisOptions,
} from './helpers/table-columns'
export { default as TableColumnResizeHandle } from './table-column-resize-handle.svelte'
export type { TableColumnResizeHandleProps } from './table-column-resize-handle.types'
export { default as TableColumnFilterPanel } from './table-column-filter-panel.svelte'
export type {
  TableColumnFilterPopupComponent,
  TableColumnFilterPopupProps,
  TableColumnFilterMeta,
  TableColumnFilterOption,
  TableColumnFilterPanelClassNames,
  TableColumnFilterPanelProps,
  TableColumnFilterPanelStyles,
  TableColumnFilterType,
} from './table-column-filter-panel.types'
export { default as TableColumnFilterTrigger } from './table-column-filter-trigger.svelte'
export { default as TableColumnSortButton } from './table-column-sort-button.svelte'
export type {
  TableColumnFilterTriggerProps,
  TableColumnSortButtonProps,
  TableSortDirection,
  TableSortState,
} from './table-column-controls.types'
export {
  useTableScrollViewport,
  type TableScrollToOptions,
  type TableScrollContextValue,
} from './helpers/table-scroll-context'
export { default as TableColumnContextMenu } from './table-column-context-menu.svelte'
export { default as TableColumnMenu } from './table-column-menu.svelte'
export type {
  TableColumnContextMenuCustomItem,
  TableColumnContextMenuItem,
  TableColumnContextMenuProps,
  TableColumnMenuProps,
} from './table-column-context-menu.types'
export { default as TableColumnMenuContent } from './table-column-menu-content.svelte'
export type {
  TableColumnMenuContentProps,
  TableColumnMenuItem,
} from './table-column-menu-content.types'
export {
  defaultColumnMenuActions,
  type TableColumnMenuAction,
  type TableColumnMenuActionContext,
  type TableColumnMenuActionKey,
} from './table-column-menu-actions'
export type { ColumnResizingState } from '@fex-design/core/table/features/column-sizing'
