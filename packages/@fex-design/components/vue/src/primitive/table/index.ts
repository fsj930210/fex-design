export type {
  ColumnDef,
  RowData,
  TableFeatures,
  VueTable,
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
} from '@tanstack/vue-table'
// TanStack v9 的列宽拖拽状态类型名是小写的 columnResizingState；沿用 core 的别名。
export type { ColumnResizingState } from '@fex-design/core/table/features/column-sizing'

export { useTable, defaultFeatureSet, defaultTableFeatures } from './use-table'
// FlexRender：TanStack 的 header/cell 渲染器，列工厂与自定义渲染 helper 需要，统一从封装入口拿。
export { FlexRender } from '@tanstack/vue-table'
export type {
  UseTableOptions,
  SpecialColumnConfig,
  SpecialColumnPosition,
} from './use-table'

export { default as TableRoot } from './table-root.vue'
export type {
  TableLoadingProps,
  TableProps,
  TableRootProps,
  TableRootHandle,
  TableScrollOptions,
  TableStickyOptions,
} from './table-elements.types'
export { default as TableHeader } from './table-header.vue'
export type { TableHeaderProps } from './table-elements.types'
export { default as TableBody } from './table-body.vue'
export type { TableBodyProps } from './table-elements.types'
export { default as TableFooter } from './table-footer.vue'
export type { TableFooterProps } from './table-elements.types'
export { default as TableRow } from './table-row.vue'
export type { TableRowProps } from './table-elements.types'
export { default as TableHead } from './table-head.vue'
export type { TableHeadProps } from './table-elements.types'
export { default as TableCell } from './table-cell.vue'
export type { TableCellProps } from './table-elements.types'
export { default as TableCaption } from './table-caption.vue'
export type { TableCaptionProps } from './table-elements.types'
export { type TableColumnAlign } from './helpers/table-align'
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
export {
  getTableRowIndentStyle,
  type TableRowIndentOptions,
} from './helpers/table-row-indent'
export { default as TableColumnsPanel } from './table-columns-panel.vue'
export type { TableColumnsPanelProps } from './table-columns-panel.types'
export { default as TableVirtualBody } from './table-virtual-body.vue'
export type {
  TableVirtualBodyHandle,
  TableVirtualBodyProps,
} from './table-elements.types'
export { default as TableColumnVirtualizer } from './table-column-virtualizer.vue'
export {
  useTableColumnVirtual,
  type UseTableColumnVirtualOptions,
} from './helpers/table-column-virtual'
export { default as TableViewport } from './table-viewport.vue'
export type { TableViewportProps } from './table-elements.types'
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
export { default as TableColumnResizeHandle } from './table-column-resize-handle.vue'
export { default as TableColumnFilterPanel } from './table-column-filter-panel.vue'
export type {
  TableColumnFilterPopupProps,
  TableColumnFilterPanelClassNames,
  TableColumnFilterPanelStyles,
  TableColumnFilterMeta,
  TableColumnFilterOption,
  TableColumnFilterPanelProps,
  TableColumnFilterType,
} from './table-column-filter-panel.types'
export { default as TableColumnFilterTrigger } from './table-column-filter-trigger.vue'
export { default as TableColumnSortButton } from './table-column-sort-button.vue'
export type {
  TableColumnFilterTriggerProps,
  TableColumnSortButtonProps,
  TableSortDirection,
  TableSortState,
} from './table-column-controls.types'
export {
  useTableScrollViewport,
  type TableScrollToOptions,
} from './helpers/table-scroll-context'
export { default as TableColumnContextMenu } from './table-column-context-menu.vue'
export { default as TableColumnMenu } from './table-column-menu.vue'
export type {
  TableColumnContextMenuCustomItem,
  TableColumnContextMenuItem,
  TableColumnContextMenuProps,
  TableColumnMenuProps,
} from './table-column-context-menu.types'
export { default as TableColumnMenuContent } from './table-column-menu-content.vue'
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
export type { TableColumnResizeHandleProps } from './table-column-resize-handle.types'
