import type { PaginationProps } from '@fex-design/react/ui/pagination'
import type { Cell, Header, ReactTable, Row, RowData, TableFeatures } from '@tanstack/react-table'
import type { CSSProperties, HTMLAttributes, ReactNode, Ref, TdHTMLAttributes } from 'react'
import type {
  TableLoadingProps,
  TableScrollOptions,
  TableScrollToOptions,
  TableStickyOptions,
} from '@fex-design/react/primitive/table'
import type { TableDensity } from '@fex-design/core/table/density'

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
export type TableStyles = Partial<Record<TableSemanticPart, CSSProperties>>

export type TablePaginationOptions = Omit<
  PaginationProps,
  'page' | 'pageSize' | 'onChange' | 'labels' | 'showTotal'
> & {
  total?: number
  onChange?: (value: { page: number; pageSize: number }) => void
  showTotal?: boolean | ((total: number) => ReactNode)
}

export interface TableVirtualOptions {
  height?: number
  estimateSize?: number
  overscan?: number
  columns?: boolean | { overscan?: number }
}

export interface TableFooterCell {
  content?: ReactNode
  colSpan?: number
  className?: string
  style?: CSSProperties
  align?: 'start' | 'center' | 'end'
}

export interface TableFooterConfig {
  rows: readonly (readonly TableFooterCell[])[]
  className?: string
  style?: CSSProperties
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

export type TableCellAttrs = TdHTMLAttributes<HTMLTableCellElement> & { hidden?: boolean }
export type TableHeadAttrs = HTMLAttributes<HTMLElement> & { hidden?: boolean }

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
  onDragEnd?: (info: {
    activeId: string
    overId: string
    nextOrder: string[]
  }) => void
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

export type TableProps<TFeatures extends TableFeatures, TData extends RowData> = Omit<
  HTMLAttributes<HTMLDivElement>,
  'onScroll' | 'children' | 'className' | 'style' | 'contextMenu'
> & {
  table: ReactTable<TFeatures, TData>
  pagination?: boolean | TablePaginationOptions
  toolbar?: ReactNode
  caption?: ReactNode
  footer?: ReactNode | TableFooterConfig
  footerSticky?: boolean
  empty?: ReactNode | false
  virtual?: boolean | TableVirtualOptions
  contextMenu?: boolean | TableContextMenuOptions
  columnDrag?: boolean | ColumnDragConfig
  rowDrag?: boolean | RowDragConfig<TData>

  onRow?: (row: Row<TFeatures, TData>, index: number) => HTMLAttributes<HTMLElement> | undefined
  onHeaderRow?: (
    headerGroup: { headers: Header<TFeatures, TData>[] },
    index: number,
  ) => HTMLAttributes<HTMLElement> | undefined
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
  ref?: Ref<TableHandle>
}
