import type { TableDensity } from '@fex-design/core/table/density'
import type {
  PaginationClassNames,
  PaginationSize,
  PaginationStyles,
} from '@fex-design/core/pagination/types'
import type {
  TableLoadingProps,
  TableScrollOptions,
  TableScrollToOptions,
  TableStickyOptions,
} from '@fex-design/vue/primitive/table'
import type { Cell, Header, Row, RowData, Table, TableFeatures } from '@tanstack/vue-table'
import type {
  HTMLAttributes,
  StyleValue,
  TdHTMLAttributes,
  VNode,
  VNodeChild,
} from 'vue'

export type TableSemanticPart =
  | 'root'
  | 'toolbar'
  | 'container'
  | 'table'
  | 'caption'
  | 'header'
  | 'headerRow'
  | 'head'
  | 'body'
  | 'row'
  | 'cell'
  | 'footer'
  | 'loading'
  | 'empty'
  | 'pagination'
  | 'resizeHandle'

export type TableClassNames = Partial<Record<TableSemanticPart, string>>
export type TableStyles = Partial<Record<TableSemanticPart, StyleValue>>

export interface TablePaginationOptions {
  total?: number | undefined
  onChange?: ((value: { page: number; pageSize: number }) => void) | undefined
  showTotal?: boolean | ((total: number) => VNodeChild) | undefined
  classNames?: PaginationClassNames | undefined
  styles?: PaginationStyles<StyleValue> | undefined
  size?: PaginationSize | undefined
  defaultPage?: number | undefined
  defaultPageSize?: number | undefined
  siblingCount?: number | undefined
  boundaryCount?: number | undefined
  showEllipsis?: boolean | undefined
  disabled?: boolean | undefined
  showSizeChanger?: boolean | undefined
  pageSizeOptions?: readonly number[] | undefined
  showQuickJumper?: boolean | undefined
  simple?: boolean | undefined
  hideOnSinglePage?: boolean | undefined
  pageSizeSelectProps?: Record<string, any> | undefined
  quickJumperProps?: Record<string, any> | undefined
}

export interface TableVirtualOptions {
  height?: number
  estimateSize?: number
  overscan?: number
  columns?: boolean | { overscan?: number }
}

export interface TableFooterCell {
  content?: VNodeChild
  colSpan?: number
  className?: string
  style?: StyleValue
  align?: 'start' | 'center' | 'end'
}

export interface TableFooterConfig {
  rows: readonly (readonly TableFooterCell[])[]
  className?: string
  style?: StyleValue
}

export interface TableHandle {
  scrollTo(options: TableScrollToOptions): void
  clearSelection(): void
  clearSort(): void
  clearFilter(): void
}

export interface TableScrollPosition {
  top: number
  left: number
  max: number
}

export type TableCellAttrs = TdHTMLAttributes & { hidden?: boolean }
export type TableHeadAttrs = HTMLAttributes & { hidden?: boolean }

export interface DragLifecycle {
  onDragStart?: (ctx: { activeId: string; activeIds: string[] }) => void
  onDragOver?: (ctx: { activeId: string; overId: string }) => void
  onDragCancel?: (ctx: {
    activeId: string
    reason: 'escape' | 'pointercancel' | 'programmatic'
  }) => void
}

export interface ColumnDragConfig extends DragLifecycle {
  activation?: 'item' | 'handle' | ('item' | 'handle')[]
  canDrop?: (ctx: { activeIds: string[]; overId: string }) => boolean
  onDragEnd?: (info: { activeId: string; overId: string; nextOrder: string[] }) => void
}

export interface RowDragConfig<TData extends RowData = RowData> extends DragLifecycle {
  activation?: 'item' | 'handle' | ('item' | 'handle')[]
  canDrop?: (ctx: { activeId: string; overId: string }) => boolean
  onDragEnd: (info: {
    activeId: string
    overId: string
    nextIds: string[]
    nextRows: TData[]
  }) => void
}

export interface TableContextMenuOptions {
  items?: readonly ('pin' | 'visibility' | 'autosize' | 'sort')[]
}

export interface TableProps<TFeatures extends TableFeatures, TData extends RowData>
  extends Omit<HTMLAttributes, 'onScroll'> {
  table: Table<TFeatures, TData>
  pagination?: boolean | TablePaginationOptions
  toolbar?: VNodeChild
  caption?: VNodeChild
  footer?: VNodeChild | TableFooterConfig
  footerSticky?: boolean
  empty?: VNodeChild | false
  virtual?: boolean | TableVirtualOptions
  contextMenu?: boolean | TableContextMenuOptions
  columnDrag?: boolean | ColumnDragConfig
  rowDrag?: boolean | RowDragConfig<TData>

  onRow?: (row: Row<TFeatures, TData>, index: number) => HTMLAttributes | undefined
  onHeaderRow?: (
    headerGroup: { headers: Header<TFeatures, TData>[] },
    index: number,
  ) => HTMLAttributes | undefined
  onCell?: (cell: Cell<TFeatures, TData>) => TableCellAttrs | undefined
  onHeaderCell?: (header: Header<TFeatures, TData>) => TableHeadAttrs | undefined
  onScroll?: (position: TableScrollPosition) => void

  loading?: boolean | TableLoadingProps
  scroll?: TableScrollOptions
  border?: boolean
  striped?: boolean
  density?: TableDensity
  sticky?: boolean | TableStickyOptions
  hoverable?: boolean

  classNames?: TableClassNames
  styles?: TableStyles
}
