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
} from '@fex-design/angular/primitive/table'

/** Table UI 公开入口：数据驱动的单个 Table + 独立导出的 TableColumnsPanel。
 * TanStack 符号（useTable / tableFeatures / ColumnDef 等）一律从 @tanstack/angular-table 导入，
 * 本入口不重导出。Table 组件自身渲染整个表格（含 tr/th/td），不导出表格结构部件。
 *
 * 与 React 入口的差异：Angular 没有 `useSortable` hook，拖拽协议以 `useSortable`
 * + `SortableContextValue` + `SORTABLE_CONTEXT` 暴露（来自 primitive/sortable）。 */
import { Table } from './table'

export { Table }

export {
  useTable,
  defaultFeatureSet,
  defaultTableFeatures,
} from '@fex-design/angular/primitive/table'
export { FlexRender, FlexRenderCell, FlexRenderDirective, flexRenderComponent } from '@fex-design/angular/primitive/table'
export type {
  UseTableOptions,
  SpecialColumnConfig,
  SpecialColumnPosition,
} from '@fex-design/angular/primitive/table'

export { TableColumnsPanel } from '@fex-design/angular/primitive/table'
export type { TableColumnsPanelProps } from '@fex-design/angular/primitive/table'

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
  ColumnDragConfig,
  RowDragConfig,
} from './table-types'

// 调用方在 ColumnDef.header / cell 里组合用的控件与列工厂；Primitive 自有符号，门面重导出。
// 逻辑绑定工厂（非组件）可从 UI 入口重导出：DnD 场景需要在自定义 DOM 上挂拖拽协议。
export { useSortable, SORTABLE_CONTEXT } from '@fex-design/angular/primitive/sortable'
export type {
  SortableBinding,
  SortableContextValue,
} from '@fex-design/angular/primitive/sortable'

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
} from '@fex-design/angular/primitive/table'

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
  TableColumnControlIcon,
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
} from '@fex-design/angular/primitive/table'
