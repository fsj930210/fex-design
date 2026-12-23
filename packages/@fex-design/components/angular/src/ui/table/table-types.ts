import type { TemplateRef } from '@angular/core'
import type { InputSignal } from '@angular/core'
import type { Cell, Header, Row, RowData, Table, TableFeatures } from '@tanstack/angular-table'
import type { TableDensity } from '@fex-design/core/table/density'
import type {
  PaginationClassNames,
  PaginationSize,
  PaginationStyles,
  PaginationValue,
} from '@fex-design/core/pagination/types'
import type {
  TableLoadingProps,
  TableScrollOptions,
  TableScrollToOptions,
  TableStickyOptions,
} from '@fex-design/angular/primitive/table'
import type { Pagination } from '@fex-design/angular/ui/pagination'
import type { NativeStyle } from '@fex-design/angular/signals/merge-style'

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
export type TableStyles = Partial<Record<TableSemanticPart, NativeStyle>>

type PaginationInputValue<T> = T extends InputSignal<infer TValue> ? TValue : never

export interface TablePaginationTotalContext {
  $implicit: number
  total: number
}

export type TablePaginationOptions = {
  total?: number | undefined
  onChange?: ((value: PaginationValue) => void) | undefined
  showTotal?: boolean | TemplateRef<TablePaginationTotalContext> | undefined
  defaultPage?: number | undefined
  defaultPageSize?: number | undefined
  siblingCount?: number | undefined
  boundaryCount?: number | undefined
  showEllipsis?: boolean | undefined
  disabled?: boolean | undefined
  size?: PaginationSize | undefined
  classNames?: PaginationClassNames | undefined
  styles?: PaginationStyles<string> | undefined
  showSizeChanger?: boolean | undefined
  pageSizeOptions?: readonly number[] | undefined
  showQuickJumper?: boolean | undefined
  simple?: boolean | undefined
  hideOnSinglePage?: boolean | undefined
  pageSizeSelectProps?: PaginationInputValue<Pagination['pageSizeSelectProps']> | undefined
  quickJumperProps?: PaginationInputValue<Pagination['quickJumperProps']> | undefined
}

export interface TableVirtualOptions {
  height?: number
  estimateSize?: number
  overscan?: number
  columns?: boolean | { overscan?: number }
}

export interface TableFooterCell {
  content?: string | number | TemplateRef<unknown> | undefined
  colSpan?: number | undefined
  className?: string | undefined
  style?: NativeStyle | undefined
  align?: 'start' | 'center' | 'end' | undefined
}

export interface TableFooterConfig {
  rows: readonly (readonly TableFooterCell[])[]
  className?: string | undefined
  style?: NativeStyle | undefined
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

export type TableAttrValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | NativeStyle
  | ((event: never) => void)

/**
 * Angular 原生属性包：`class` / `style` 由渲染管线合并，其余属性（`aria-*`、`data-*`、
 * `onClick` 等事件回调）经 `nativeAttributes` 原样挂到对应元素上。
 */
export interface TableAttrs {
  id?: string | undefined
  title?: string | undefined
  role?: string | undefined
  tabIndex?: number | undefined
  hidden?: boolean | undefined
  colSpan?: number | undefined
  rowSpan?: number | undefined
  class?: string | undefined
  style?: NativeStyle | undefined
  onClick?: ((event: MouseEvent) => void) | undefined
  onDoubleClick?: ((event: MouseEvent) => void) | undefined
  onMouseEnter?: ((event: MouseEvent) => void) | undefined
  onMouseLeave?: ((event: MouseEvent) => void) | undefined
  onContextMenu?: ((event: MouseEvent) => void) | undefined
  onKeyDown?: ((event: KeyboardEvent) => void) | undefined
  onKeyUp?: ((event: KeyboardEvent) => void) | undefined
  onFocus?: ((event: FocusEvent) => void) | undefined
  onBlur?: ((event: FocusEvent) => void) | undefined
  [attribute: string]: TableAttrValue
}

export type TableRowAttrs = TableAttrs
export type TableCellAttrs = TableAttrs
export type TableHeadAttrs = TableAttrs

export interface DragLifecycle {
  onDragStart?: ((ctx: { activeId: string; activeIds: string[] }) => void) | undefined
  onDragOver?: ((ctx: { activeId: string; overId: string }) => void) | undefined
  onDragCancel?:
    | ((ctx: { activeId: string; reason: 'escape' | 'pointercancel' | 'programmatic' }) => void)
    | undefined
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
  items?: readonly ('pin' | 'visibility' | 'autosize' | 'sort')[] | undefined
}

export interface TableProps<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> {
  table: Table<TFeatures, TData>
  pagination?: boolean | TablePaginationOptions | undefined
  toolbar?: string | number | TemplateRef<unknown> | undefined
  caption?: string | number | TemplateRef<unknown> | undefined
  footer?: string | number | TemplateRef<unknown> | TableFooterConfig | undefined
  footerSticky?: boolean | undefined
  empty?: string | number | TemplateRef<unknown> | false | undefined
  virtual?: boolean | TableVirtualOptions | undefined
  contextMenu?: boolean | TableContextMenuOptions | undefined
  columnDrag?: boolean | ColumnDragConfig | undefined
  rowDrag?: boolean | RowDragConfig<TData> | undefined
  onRow?:
    | ((row: Row<TFeatures, TData>, index: number) => TableRowAttrs | undefined)
    | undefined
  onHeaderRow?:
    | ((
        headerGroup: { headers: Header<TFeatures, TData>[] },
        index: number,
      ) => TableRowAttrs | undefined)
    | undefined
  onCell?: ((cell: Cell<TFeatures, TData>) => TableCellAttrs | undefined) | undefined
  onHeaderCell?: ((header: Header<TFeatures, TData>) => TableHeadAttrs | undefined) | undefined
  /** 输出事件：视口滚动时携带 `{ top, left, max }`。 */
  scrollChange?: ((position: TableScrollPosition) => void) | undefined

  loading?: boolean | TableLoadingProps | undefined
  scroll?: TableScrollOptions | undefined
  border?: boolean | undefined
  striped?: boolean | undefined
  density?: TableDensity | undefined
  sticky?: boolean | TableStickyOptions | undefined
  hoverable?: boolean | undefined

  classNames?: TableClassNames | undefined
  styles?: TableStyles | undefined
}
