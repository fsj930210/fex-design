import { useImperativeHandle, useRef, type CSSProperties } from 'react'
import type { PaginationState, RowData, TableFeatures } from '@tanstack/react-table'
import { cn } from '@fex-design/utils'
import { Pagination } from '@fex-design/react/ui/pagination'
import { type TableRootHandle } from '@fex-design/react/primitive/table'
import { RenderTable } from './table-render'
import type { TableHandle, TablePaginationOptions, TableProps } from './table-types'
import type { TableHeaderContextMenu } from './table-render-header'

const DOM_PROP_KEYS = new Set([
  'id',
  'title',
  'role',
  'tabIndex',
  'onClick',
  'onDoubleClick',
  'onMouseEnter',
  'onMouseLeave',
  'onContextMenu',
  'onKeyDown',
  'onKeyUp',
  'onFocus',
  'onBlur',
  'aria-label',
  'aria-labelledby',
  'aria-describedby',
])

const RENDER_PROP_KEYS = new Set([
  'loading',
  'scroll',
  'border',
  'striped',
  'density',
  'sticky',
  'hoverable',
  'caption',
  'footer',
  'footerSticky',
  'virtual',
])

interface MutableTable {
  state?: { pagination?: PaginationState }
  atoms?: { pagination?: { get?: () => PaginationState | undefined } }
  getState?: () => { pagination?: PaginationState }
  getFilteredRowModel?: () => { rows: readonly unknown[] }
  getRowModel: () => { rows: readonly unknown[] }
  setPagination?: (value: PaginationState) => void
  resetRowSelection?: () => void
  resetSorting?: () => void
  resetColumnFilters?: () => void
  setGlobalFilter?: (value: undefined) => void
  setColumnOrder?: (order: string[]) => void
}

function TablePagination({
  table,
  options,
  className,
  style,
}: {
  table: MutableTable
  options: TablePaginationOptions | true
  className?: string
  style?: CSSProperties
}) {
  const config: TablePaginationOptions = options === true ? {} : options
  const { total, onChange, showTotal, classNames, ...display } = config
  // TanStack v9 exposes the subscribed snapshot on `state`; `atoms` / `getState` are fallbacks
  // for tables created outside the React adapter.
  const pagination =
    table.state?.pagination ??
    table.atoms?.pagination?.get?.() ??
    table.getState?.()?.pagination
  const pageIndex = pagination?.pageIndex ?? 0
  const pageSize = pagination?.pageSize ?? 10
  const resolvedTotal =
    total ?? table.getFilteredRowModel?.().rows.length ?? table.getRowModel().rows.length
  return (
    <Pagination
      {...(display as object)}
      className={cn('w-full', className)}
      style={style}
      classNames={classNames}
      showTotal={
        typeof showTotal === 'function'
          ? (snapshot) => showTotal(snapshot.total)
          : (showTotal ?? false)
      }
      total={resolvedTotal}
      page={pageIndex + 1}
      pageSize={pageSize}
      onChange={(value) => {
        table.setPagination?.({ pageIndex: value.page - 1, pageSize: value.pageSize })
        onChange?.(value)
      }}
    />
  )
}

/** UI Table：只消费 table 实例，能力开关全在 useTable；此处只做渲染组合与交互入口映射。 */
export function Table<TFeatures extends TableFeatures, TData extends RowData>({
  table,
  toolbar,
  pagination,
  empty,
  classNames,
  styles,
  onRow,
  onHeaderRow,
  onCell,
  onHeaderCell,
  onScroll,
  contextMenu,
  ref,
  ...renderProps
}: TableProps<TFeatures, TData>) {
  // 内部 TableRoot 的句柄：命令式滚动委托给它，不向外暴露裸 DOM。
  const rootRef = useRef<TableRootHandle>(null)
  const mutableTable = table as unknown as MutableTable
  const handle: TableHandle = {
    scrollTo: (options) => rootRef.current?.scrollTo(options),
    clearSelection: () => mutableTable.resetRowSelection?.(),
    clearSort: () => mutableTable.resetSorting?.(),
    clearFilter: () => {
      mutableTable.resetColumnFilters?.()
      mutableTable.setGlobalFilter?.(undefined)
    },
  }
  useImperativeHandle(ref, () => handle, [table])

  const defaultEmpty = empty === undefined ? 'No data' : empty
  const renderTableProps: Record<string, unknown> = {}
  for (const key of RENDER_PROP_KEYS) {
    if (key in renderProps) renderTableProps[key] = (renderProps as Record<string, unknown>)[key]
  }
  // 交互入口直接贯穿到渲染层；meta.span / contextMenu 由渲染层读取，不再经过 legacy 中转。
  renderTableProps.onRow = onRow
  renderTableProps.onCell = onCell
  renderTableProps.onHeaderCell = onHeaderCell
  renderTableProps.onHeaderRow = onHeaderRow
  const headerMenu: TableHeaderContextMenu | undefined = contextMenu
    ? { table: table as never, items: contextMenu === true ? undefined : contextMenu.items }
    : undefined
  renderTableProps.contextMenu = headerMenu
  renderTableProps.rootRef = rootRef
  renderTableProps.onScroll = onScroll

  const domProps: Record<string, unknown> = {}
  for (const key of Object.keys(renderProps)) {
    if (DOM_PROP_KEYS.has(key) || key.startsWith('data-') || key.startsWith('aria-')) {
      domProps[key] = (renderProps as Record<string, unknown>)[key]
    }
  }
  return (
    <div
      data-slot="table-ui"
      className={cn('flex w-full min-w-0 flex-col gap-3', classNames?.root)}
      style={styles?.root}
      {...domProps}
    >
      {toolbar === undefined ? null : (
        <div data-slot="table-toolbar" className={classNames?.toolbar} style={styles?.toolbar}>
          {toolbar}
        </div>
      )}
      <RenderTable
        {...({
          table,
          empty: defaultEmpty === false ? undefined : defaultEmpty,
          classNames,
          styles,
          ...renderTableProps,
        } as any)}
      />
      {pagination ? (
        <TablePagination
          {...({
            table: mutableTable,
            options: pagination,
            className: classNames?.pagination,
            style: styles?.pagination,
          } as any)}
        />
      ) : null}
    </div>
  )
}
