import type { PaginationState, RowData, TableFeatures } from '@tanstack/table-core'
import { cn } from '@fex-design/utils'
import { mergeStyle } from '@fex-design/solid/primitives/merge-style'
import { Pagination, type PaginationProps } from '@fex-design/solid/ui/pagination'
import { Show, createMemo, splitProps, type JSX } from 'solid-js'
import type { TableRootHandle } from '@fex-design/solid/primitive/table'
import { RenderTable } from './table-render'
import type { TableHandle, TablePaginationOptions, TableProps } from './table-types'
import type { TableHeaderContextMenu } from './table-render-header'

// Solid 原生事件名是 onDblClick（不是 React 的 onDoubleClick）；其余是文档列出的根节点直通属性。
const DOM_PROP_KEYS = new Set([
  'id',
  'title',
  'role',
  'tabIndex',
  'onClick',
  'onDblClick',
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

interface MutableTable {
  atoms?: { pagination?: { get?: () => PaginationState | undefined } }
  state?: { pagination?: PaginationState | undefined }
  getState?: () => { pagination?: PaginationState | undefined }
  getFilteredRowModel?: () => { rows: readonly unknown[] }
  getRowModel: () => { rows: readonly unknown[] }
  setPagination?: (value: PaginationState) => void
  resetRowSelection?: () => void
  resetSorting?: () => void
  resetColumnFilters?: () => void
  setGlobalFilter?: (value: undefined) => void
}

interface TablePaginationProps {
  table: MutableTable
  options: TablePaginationOptions | true
  class?: string | undefined
  style?: JSX.CSSProperties | undefined
}

function TablePagination(props: TablePaginationProps) {
  const config = (): TablePaginationOptions => (props.options === true ? {} : props.options)
  // Solid adapter wires atoms into dependency tracking; atom reads inside this accessor stay live.
  const pagination = () =>
    props.table.atoms?.pagination?.get?.() ??
    props.table.state?.pagination ??
    props.table.getState?.()?.pagination
  const pageIndex = () => pagination()?.pageIndex ?? 0
  const pageSize = () => pagination()?.pageSize ?? 10
  const resolvedTotal = () =>
    config().total ??
    props.table.getFilteredRowModel?.().rows.length ??
    props.table.getRowModel().rows.length
  const display = (): Omit<
    TablePaginationOptions,
    'total' | 'onChange' | 'showTotal' | 'classNames'
  > => {
    const { total: _total, onChange: _onChange, showTotal: _showTotal, classNames: _cn, ...rest } =
      config()
    return rest
  }
  const showTotal = (): NonNullable<PaginationProps['showTotal']> => {
    const value = config().showTotal
    return typeof value === 'function'
      ? (snapshot) => value(snapshot.total)
      : (value ?? false)
  }
  return (
    <Pagination
      {...display()}
      class={cn('w-full', props.class)}
      style={props.style}
      classNames={config().classNames}
      showTotal={showTotal()}
      total={resolvedTotal()}
      page={pageIndex() + 1}
      pageSize={pageSize()}
      onChange={(value) => {
        props.table.setPagination?.({ pageIndex: value.page - 1, pageSize: value.pageSize })
        config().onChange?.(value)
      }}
    />
  )
}

/** UI Table：只消费 table 实例，能力开关全在 useTable；此处只做渲染组合与交互入口映射。 */
export function Table<TFeatures extends TableFeatures, TData extends RowData>(
  props: TableProps<TFeatures, TData>,
) {
  const [local, renderProps] = splitProps(props, [
    'table',
    'toolbar',
    'pagination',
    'empty',
    'classNames',
    'styles',
    'onRow',
    'onHeaderRow',
    'onCell',
    'onHeaderCell',
    'onScroll',
    'contextMenu',
    'ref',
  ])
  // 内部 TableRoot 的句柄：命令式滚动委托给它，不向外暴露裸 DOM。
  let rootHandle: TableRootHandle | undefined
  const mutableTable = (): MutableTable => local.table as unknown as MutableTable
  const handle: TableHandle = {
    scrollTo: (options) => rootHandle?.scrollTo(options),
    clearSelection: () => mutableTable().resetRowSelection?.(),
    clearSort: () => mutableTable().resetSorting?.(),
    clearFilter: () => {
      mutableTable().resetColumnFilters?.()
      mutableTable().setGlobalFilter?.(undefined)
    },
  }
  local.ref?.(handle)

  const defaultEmpty = () => {
    const empty = local.empty
    return empty === undefined ? 'No data' : empty
  }

  const resolveContextMenu = (): TableHeaderContextMenu | undefined => {
    const menu = local.contextMenu
    if (!menu) return undefined
    return { table: local.table as any, items: menu === true ? undefined : menu.items }
  }

  const domProps = createMemo(() => {
    const result: Record<string, unknown> = {}
    for (const key of Object.keys(renderProps)) {
      if (DOM_PROP_KEYS.has(key) || key.startsWith('data-') || key.startsWith('aria-')) {
        result[key] = (renderProps as Record<string, unknown>)[key]
      }
    }
    return result
  })

  const handleScroll = (position: { top: number; left: number; max: number }) => {
    local.onScroll?.(position)
  }

  return (
    <div
      data-slot="table-ui"
      class={cn('flex w-full min-w-0 flex-col gap-3', local.classNames?.root)}
      style={mergeStyle(local.styles?.root)}
      {...domProps()}
    >
      <Show when={local.toolbar !== undefined}>
        <div
          data-slot="table-toolbar"
          class={local.classNames?.toolbar}
          style={local.styles?.toolbar}
        >
          {local.toolbar}
        </div>
      </Show>
      <RenderTable
        table={local.table as any}
        empty={defaultEmpty() === false ? undefined : defaultEmpty()}
        classNames={local.classNames}
        styles={local.styles}
        loading={renderProps.loading}
        scroll={renderProps.scroll}
        border={renderProps.border}
        striped={renderProps.striped}
        density={renderProps.density}
        sticky={renderProps.sticky}
        hoverable={renderProps.hoverable}
        caption={renderProps.caption}
        footer={renderProps.footer}
        footerSticky={renderProps.footerSticky}
        virtual={renderProps.virtual}
        onRow={local.onRow}
        onCell={local.onCell}
        onHeaderCell={local.onHeaderCell}
        onHeaderRow={local.onHeaderRow}
        contextMenu={resolveContextMenu()}
        onScroll={handleScroll}
        ref={(handle) => {
          rootHandle = handle
        }}
      />
      <Show when={local.pagination}>
        {(pagination) => (
          <TablePagination
            table={mutableTable()}
            options={pagination()}
            class={local.classNames?.pagination}
            style={local.styles?.pagination}
          />
        )}
      </Show>
    </div>
  )
}
