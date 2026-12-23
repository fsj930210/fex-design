import type {
  Cell,
  Header,
  Row,
  RowData,
  SvelteTable,
  TableFeatures,
} from '@tanstack/svelte-table'
import type { HTMLAttributes, HTMLTdAttributes } from 'svelte/elements'
import type { Snippet } from 'svelte'
import type {
  PaginationChangeDetails,
  PaginationClassNames,
  PaginationPart,
  PaginationSize,
  PaginationSnapshot,
  PaginationStyles,
  PaginationValue,
} from '@fex-design/core/pagination/types'
import type { TableDensity } from '@fex-design/core/table/density'
import type {
  TableLoadingProps,
  TableScrollOptions,
  TableScrollToOptions,
  TableStickyOptions,
} from '@fex-design/svelte/primitive/table'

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
export type TableStyles = Partial<Record<TableSemanticPart, string>>

export interface TablePaginationOptions {
  total?: number | undefined
  onChange?: ((value: PaginationValue, details?: PaginationChangeDetails) => void) | undefined
  showTotal?: boolean | Snippet<[number]> | undefined
  size?: PaginationSize | undefined
  siblingCount?: number | undefined
  boundaryCount?: number | undefined
  showEllipsis?: boolean | undefined
  disabled?: boolean | undefined
  showSizeChanger?: boolean | undefined
  pageSizeOptions?: readonly number[] | undefined
  showQuickJumper?: boolean | undefined
  simple?: boolean | undefined
  hideOnSinglePage?: boolean | undefined
  classNames?: Partial<Record<PaginationPart, string>> | undefined
  styles?: PaginationStyles<string> | undefined
  pageContent?: Snippet<[number, boolean]> | undefined
  previous?: Snippet | undefined
  next?: Snippet | undefined
  ellipsis?: Snippet | undefined
  totalContent?: Snippet<[PaginationSnapshot]> | undefined
}

export interface TableVirtualOptions {
  height?: number | undefined
  estimateSize?: number | undefined
  overscan?: number | undefined
  columns?: boolean | { overscan?: number | undefined } | undefined
}

export interface TableFooterCell {
  content?: string | Snippet | undefined
  colSpan?: number | undefined
  className?: string | undefined
  style?: string | undefined
  align?: 'start' | 'center' | 'end' | undefined
}

export interface TableFooterConfig {
  rows: readonly (readonly TableFooterCell[])[]
  className?: string | undefined
  style?: string | undefined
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

export type TableCellAttrs = HTMLTdAttributes & { hidden?: boolean }
export type TableHeadAttrs = HTMLAttributes<HTMLElement> & { hidden?: boolean }

export interface DragLifecycle {
  onDragStart?: ((ctx: { activeId: string; activeIds: string[] }) => void) | undefined
  onDragOver?: ((ctx: { activeId: string; overId: string }) => void) | undefined
  onDragCancel?:
    | ((ctx: {
        activeId: string
        reason: 'escape' | 'pointercancel' | 'programmatic'
      }) => void)
    | undefined
}

export interface ColumnDragConfig extends DragLifecycle {
  activation?: 'item' | 'handle' | ('item' | 'handle')[] | undefined
  canDrop?: ((ctx: { activeIds: string[]; overId: string }) => boolean) | undefined
  onDragEnd?:
    | ((info: { activeId: string; overId: string; nextOrder: string[] }) => void)
    | undefined
}

export interface RowDragConfig<TData extends RowData = RowData> extends DragLifecycle {
  activation?: 'item' | 'handle' | ('item' | 'handle')[] | undefined
  canDrop?: ((ctx: { activeId: string; overId: string }) => boolean) | undefined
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

export type TableProps<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> = Omit<HTMLAttributes<HTMLDivElement>, 'onscroll' | 'children' | 'class' | 'style'> & {
  table: SvelteTable<TFeatures, TData>
  pagination?: boolean | TablePaginationOptions | undefined
  toolbar?: string | Snippet | undefined
  caption?: string | Snippet | undefined
  footer?: string | Snippet | TableFooterConfig | undefined
  footerSticky?: boolean | undefined
  empty?: string | Snippet | false | undefined
  virtual?: boolean | TableVirtualOptions | undefined
  contextMenu?: boolean | TableContextMenuOptions | undefined
  columnDrag?: boolean | ColumnDragConfig | undefined
  rowDrag?: boolean | RowDragConfig<TData> | undefined
  /** 根节点 class（等价于 classNames.root 的便捷写法）。 */
  class?: string | undefined | null
  /** 根节点 style（等价于 styles.root 的便捷写法）。 */
  style?: string | undefined

  onRow?:
    | ((row: Row<TFeatures, TData>, index: number) => HTMLAttributes<HTMLElement> | undefined)
    | undefined
  onHeaderRow?:
    | ((
        headerGroup: { headers: Header<TFeatures, TData>[] },
        index: number,
      ) => HTMLAttributes<HTMLElement> | undefined)
    | undefined
  onCell?:
    | ((cell: Cell<TFeatures, TData>) => TableCellAttrs | undefined)
    | undefined
  onHeaderCell?:
    | ((header: Header<TFeatures, TData>) => TableHeadAttrs | undefined)
    | undefined
  onScroll?: ((position: TableScrollPosition) => void) | undefined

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
