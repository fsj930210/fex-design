import type { PaginationProps } from '@fex-design/solid/ui/pagination'
import type { Cell, Header, Row, RowData, TableFeatures } from '@tanstack/table-core'
import type { SolidTable } from '@tanstack/solid-table'
import type { JSX } from 'solid-js'
import type {
  TableLoadingProps,
  TableScrollOptions,
  TableScrollToOptions,
  TableStickyOptions,
} from '@fex-design/solid/primitive/table'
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
export type TableStyles = Partial<Record<TableSemanticPart, JSX.CSSProperties>>

export type TablePaginationOptions = Omit<
  PaginationProps,
  'page' | 'pageSize' | 'onChange' | 'labels' | 'showTotal'
> & {
  total?: number
  onChange?: (value: { page: number; pageSize: number }) => void
  showTotal?: boolean | ((total: number) => JSX.Element)
}

export interface TableVirtualOptions {
  height?: number
  estimateSize?: number
  overscan?: number
  columns?: boolean | { overscan?: number }
}

export interface TableFooterCell {
  content?: JSX.Element
  colSpan?: number
  className?: string
  style?: JSX.CSSProperties
  align?: 'start' | 'center' | 'end'
}

export interface TableFooterConfig {
  rows: readonly (readonly TableFooterCell[])[]
  className?: string
  style?: JSX.CSSProperties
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

// Solid 的 JSX 属性带元素级 `ref`，直接复用原生 td/th 属性集合：
// 剔除与组件对齐枚举（TableColumnAlign）冲突的原生 `align`，改由组件自己的 `align` 接管。
export type TableCellAttrs = Omit<JSX.TdHTMLAttributes<HTMLTableCellElement>, 'align'> & {
  hidden?: boolean
  align?: 'start' | 'center' | 'end' | undefined
}
export type TableHeadAttrs = Omit<JSX.ThHTMLAttributes<HTMLTableCellElement>, 'align'> & {
  hidden?: boolean
  align?: 'start' | 'center' | 'end' | undefined
}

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
  JSX.HTMLAttributes<HTMLDivElement>,
  'onScroll' | 'children' | 'class' | 'style' | 'contextMenu' | 'ref'
> & {
  table: SolidTable<TFeatures, TData>
  pagination?: boolean | TablePaginationOptions
  toolbar?: JSX.Element
  caption?: JSX.Element
  footer?: JSX.Element | TableFooterConfig
  footerSticky?: boolean
  empty?: JSX.Element | false
  virtual?: boolean | TableVirtualOptions
  contextMenu?: boolean | TableContextMenuOptions
  columnDrag?: boolean | ColumnDragConfig
  rowDrag?: boolean | RowDragConfig<TData>

  onRow?: (
    row: Row<TFeatures, TData>,
    index: number,
  ) => JSX.HTMLAttributes<HTMLTableRowElement> | undefined
  onHeaderRow?: (
    headerGroup: { headers: Header<TFeatures, TData>[] },
    index: number,
  ) => JSX.HTMLAttributes<HTMLTableRowElement> | undefined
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
  ref?: (handle: TableHandle) => void
}
