import { ExampleFrame, RenderTable, type TablePerson, remoteData } from './_table-example-utils'
import type {
  ColumnDef,
  ColumnFiltersState,
  ColumnPinningState,
  ColumnVisibilityState,
  OnChangeFn,
  PaginationState,
  RowSelectionState,
  SortingState,
} from '@fex-design/solid/primitive/table'
import {
  defaultTableFeatures,
  TableColumnContextMenu,
  TableColumnFilterPanel,
  TableColumnSortButton,
  useTable,
} from '@fex-design/solid/primitive/table'
import { createSignal, type JSX } from 'solid-js'
import { TablePaginationBar } from './_table-pagination-bar'

/** TanStack 的 OnChangeFn 更新器可能是函数；本地等价实现，示例不依赖 tanstack 值导入。 */
function functionalUpdate<T>(updater: T | ((old: T) => T), current: T): T {
  return typeof updater === 'function' ? (updater as (old: T) => T)(current) : updater
}

/** 合并前后状态里出现过的列 id —— 就是本次要发给后端的字段。 */
function touchedColumns(before: readonly string[], after: readonly string[]): string[] {
  return [...new Set([...before, ...after])]
}

/** 真实项目把 console.log 换成后端请求：列状态发给服务端，用返回的数据 setData。 */
function reportServer(
  action: string,
  columns: readonly string[],
  state: unknown,
  setLog: (value: string) => void,
) {
  const line = `${action} → 字段 [${columns.join(', ') || '—'}]`
  console.log('[server]', line, state)
  setLog(line)
}

/**
 * 表头控件放在组件外：setState 会重渲染表格，内联 header 每次都是新组件类型，
 * 会让筛选面板这类带浮层的子树被卸载。
 */
const sortableHeader =
  (label: string, withFilter = false) =>
  (props: { column: any }) => (
    <div class="flex items-center gap-1">
      <span>{label}</span>
      <TableColumnSortButton column={props.column} />
      {withFilter ? <TableColumnFilterPanel column={props.column} /> : null}
    </div>
  )

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  {
    accessorKey: 'name',
    size: 200,
    header: sortableHeader('Name', true),
    meta: { filter: { type: 'input', queryKey: 'name' } },
    filterFn: 'includesString',
  },
  {
    accessorKey: 'department',
    size: 200,
    header: sortableHeader('Department'),
  },
  {
    accessorKey: 'status',
    size: 160,
    header: sortableHeader('Status'),
    meta: {
      filter: {
        type: 'radio-select',
        queryKey: 'status',
        options: ['active', 'paused', 'invited'].map((value) => ({ value, label: value })),
      },
    },
    filterFn: 'equalsString',
  },
]

export function ServerInteractionExample() {
  const [sorting, setSorting] = createSignal<SortingState>([])
  const [columnFilters, setColumnFilters] = createSignal<ColumnFiltersState>([])
  const [columnPinning, setColumnPinning] = createSignal<ColumnPinningState>({
    start: [],
    end: [],
  })
  const [columnVisibility, setColumnVisibility] = createSignal<ColumnVisibilityState>({})
  const [columnOrder, setColumnOrder] = createSignal<string[]>([
    '__selection__',
    'name',
    'department',
    'status',
  ])
  const [rowSelection, setRowSelection] = createSignal<RowSelectionState>({})
  const [pagination, setPagination] = createSignal<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const [log, setLog] = createSignal('等待交互：排序 / 筛选 / 右键菜单 / 勾选 / 翻页')

  const onSortingChange: OnChangeFn<SortingState> = (updater) => {
    const next = functionalUpdate(updater, sorting())
    reportServer(
      'sort',
      touchedColumns(
        sorting().map((s) => s.id),
        next.map((s) => s.id),
      ),
      next,
      setLog,
    )
    setSorting(next)
  }
  const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = (updater) => {
    const next = functionalUpdate(updater, columnFilters())
    reportServer(
      'filter',
      touchedColumns(
        columnFilters().map((f) => f.id),
        next.map((f) => f.id),
      ),
      next,
      setLog,
    )
    setColumnFilters(next)
  }
  const onColumnPinningChange: OnChangeFn<ColumnPinningState> = (updater) => {
    const current = columnPinning()
    const next = functionalUpdate(updater, current)
    const before = [...(current.start ?? []), ...(current.end ?? [])]
    const after = [...(next.start ?? []), ...(next.end ?? [])]
    reportServer('pin', touchedColumns(before, after), next, setLog)
    setColumnPinning(next)
  }
  const onColumnVisibilityChange: OnChangeFn<ColumnVisibilityState> = (updater) => {
    const current = columnVisibility()
    const next = functionalUpdate(updater, current)
    reportServer(
      'visibility',
      touchedColumns(Object.keys(current), Object.keys(next)),
      next,
      setLog,
    )
    setColumnVisibility(next)
  }
  const onColumnOrderChange: OnChangeFn<string[]> = (updater) => {
    const next = functionalUpdate(updater, columnOrder())
    reportServer('order', next, next, setLog)
    setColumnOrder(next)
  }
  const onRowSelectionChange: OnChangeFn<RowSelectionState> = (updater) => {
    const next = functionalUpdate(updater, rowSelection())
    reportServer(
      'select',
      Object.keys(next).filter((id) => next[id]),
      next,
      setLog,
    )
    setRowSelection(next)
  }
  const onPaginationChange: OnChangeFn<PaginationState> = (updater) => {
    const next = functionalUpdate(updater, pagination())
    reportServer('paginate', [], next, setLog)
    setPagination(next)
  }

  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    // 服务端模式：表格只拿当前页数据，total 仍是全量；切页时由服务端返回对应切片。
    data: remoteData.slice(
      pagination().pageIndex * pagination().pageSize,
      (pagination().pageIndex + 1) * pagination().pageSize,
    ),
    columns,
    getRowId: (row) => row.id,
    // 服务端模式（封装默认 manual* = true）：全部受控切片与回调归进对应组，state 不再扁平传。
    sorting: { state: sorting(), onSortingChange },
    columnFilters: { state: columnFilters(), onColumnFiltersChange },
    columnPinning: { state: columnPinning(), onColumnPinningChange },
    columnVisibility: { state: columnVisibility(), onColumnVisibilityChange },
    columnOrder: { state: columnOrder(), onColumnOrderChange },
    // 选择列由工厂提供，关掉自动插入。
    rowSelection: { state: rowSelection(), onRowSelectionChange },
    pagination: { state: pagination(), onPaginationChange },
  }))

  /** 右键整块表头打开菜单，演示 pin / 显隐 / 左右移动也走各自的回调。 */
  const wrapHeader = (
    header: any,
    renderHead: (extra?: Record<string, any>) => JSX.Element,
  ) => {
    const column = header.column
    if (column.columns?.length) return renderHead()
    return (
      <TableColumnContextMenu
        column={column}
        table={table}
        items={[
          'pin',
          'move-left',
          'move-right',
          'visibility',
          'autosize',
          'autosize-all',
          'reset-size',
        ]}
        trigger={(props) => {
          const { type: _type, ...rest } = props as Record<string, any>
          return renderHead(rest)
        }}
      />
    )
  }

  return (
    <div class="w-full min-w-0 space-y-2">
      <ExampleFrame>
        <RenderTable table={table} scroll={{ x: 720, y: 240 }} wrapHeader={wrapHeader} />
      </ExampleFrame>
      <TablePaginationBar
        total={remoteData.length}
        pagination={pagination()}
        pageSizeOptions={[5, 10, 20, 100]}
        onPaginationChange={onPaginationChange}
      />
      <p class="text-xs text-muted-foreground">最近交互：{log()}（打开控制台查看完整请求参数）</p>
      <p class="text-xs text-muted-foreground">
        所有交互都走受控 state + onXxxChange：回调里先算出发生变化的字段，console.log
        处替换为后端请求， 再用服务端返回的数据更新表格。示例仍用本地数据即时反馈，便于对照。
      </p>
    </div>
  )
}
