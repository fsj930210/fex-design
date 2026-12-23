export type {
  ColumnDef,
  RowData,
  TableFeatures,
  AngularTable,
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
} from '@tanstack/angular-table'
// 这版 TanStack v9 没有 `ColumnResizingState` 类型名，取 core 按官方 `columnResizingState`
// 起的别名，保持入口类型清单与其它框架一致。
export type { ColumnResizingState } from '@fex-design/core/table/features/column-sizing'

export { useTable, defaultFeatureSet, defaultTableFeatures } from './use-table'
// 与 React 入口的差异：Angular 没有 `useSortable` hook，拖拽协议以 `useSortable`
// + `SortableContextValue` + `SORTABLE_CONTEXT` 暴露（来自 primitive/sortable）。
export { useSortable, SORTABLE_CONTEXT } from '@fex-design/angular/primitive/sortable'
export type {
  SortableBinding,
  SortableContextValue,
} from '@fex-design/angular/primitive/sortable'
export type {
  UseTableOptions,
  SpecialColumnConfig,
  SpecialColumnPosition,
} from './use-table'
export { FlexRender, FlexRenderCell, FlexRenderDirective, flexRenderComponent } from './use-table'
export {
  TableRoot,
  type TableLoadingProps,
  type TableProps,
  type TableRootProps,
  type TableScrollOptions,
  type TableStickyOptions,
} from './table-root'
export { TableHeader, type TableHeaderProps } from './table-header'
export { TableBody, type TableBodyProps } from './table-body'
export { TableFooter, type TableFooterProps } from './table-footer'
export { TableRow, type TableRowProps } from './table-row'
export { TableHead, type TableHeadProps } from './table-head'
export { TableCell, type TableCellProps } from './table-cell'
export { TableCaption, type TableCaptionProps } from './table-caption'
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
export { TableColumnsPanel, type TableColumnsPanelProps } from './table-columns-panel'
export {
  TableVirtualBody,
  type TableVirtualBodyHandle,
  type TableVirtualBodyProps,
} from './table-virtual-body'
export { TableColumnVirtualizer } from './table-column-virtualizer'
export {
  injectTableColumnVirtual,
  type UseTableColumnVirtualOptions,
} from './helpers/table-column-virtual'
export { TableViewport, type TableViewportProps } from './table-viewport'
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
export {
  TableColumnResizeHandle,
  type TableColumnResizeHandleProps,
} from './table-column-resize-handle'
export {
  TableColumnFilterPanel,
  type TableColumnFilterPopupProps,
  type TableColumnFilterPanelClassNames,
  type TableColumnFilterPanelStyles,
  type TableColumnFilterMeta,
  type TableColumnFilterOption,
  type TableColumnFilterPanelProps,
  type TableColumnFilterType,
} from './table-column-filter-panel'
export {
  TableColumnFilterTrigger,
  TableColumnSortButton,
  type TableColumnFilterTriggerProps,
  type TableColumnSortButtonProps,
  type TableSortDirection,
  type TableSortState,
} from './table-column-controls'
export type { TableColumnControlIcon } from './table-column-sort-button'
export { useTableScrollViewport, type TableScrollToOptions } from './helpers/table-scroll-context'
export {
  TableColumnContextMenu,
  TableColumnMenu,
  type TableColumnContextMenuCustomItem,
  type TableColumnContextMenuItem,
  type TableColumnContextMenuProps,
  type TableColumnMenuProps,
} from './table-column-context-menu'
export {
  TableColumnMenuContent,
  type TableColumnMenuContentProps,
  type TableColumnMenuItem,
} from './table-column-menu-content'
export {
  defaultColumnMenuActions,
  type TableColumnMenuAction,
  type TableColumnMenuActionContext,
  type TableColumnMenuActionKey,
} from './table-column-menu-actions'
