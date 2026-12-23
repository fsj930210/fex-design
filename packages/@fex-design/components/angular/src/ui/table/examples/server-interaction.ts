import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import {
  defaultTableFeatures,
  flexRenderComponent,
  Table,
  useTable,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnPinningState,
  type ColumnVisibilityState,
  type HeaderContext,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type TableContextMenuOptions,
} from '@fex-design/angular/ui/table'
import { Pagination, type PaginationValue } from '@fex-design/angular/ui/pagination'
import { SortFilterHeaderCell } from './_parts/table-header-cells'
import { remoteData, type TablePerson } from './_table-example-utils'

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
  ({ column }: HeaderContext<typeof defaultTableFeatures, TablePerson, unknown>) =>
    flexRenderComponent(SortFilterHeaderCell, {
      inputs: { label, column: column as any, filter: withFilter },
    })

const columns = [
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
] as unknown as ColumnDef<typeof defaultTableFeatures, TablePerson>[]

/** Angular `TableContextMenuOptions.items` 的类型比运行时支持的内置项窄，这里按真实菜单项传入。 */
const contextMenuOptions = {
  items: ['pin', 'move-left', 'move-right', 'visibility', 'autosize', 'autosize-all', 'reset-size'],
} as unknown as TableContextMenuOptions

@Component({
  selector: 'server-interaction-example',
  standalone: true,
  imports: [Table, Pagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './server-interaction.html',
})
export class ServerInteractionExample {
  protected readonly rowTotal = remoteData.length
  protected readonly pageSizeOptions = [5, 10, 20, 100]
  protected readonly contextMenuOptions = contextMenuOptions
  protected readonly log = signal('等待交互：排序 / 筛选 / 右键菜单 / 勾选 / 翻页')
  protected readonly sorting = signal<SortingState>([])
  protected readonly columnFilters = signal<ColumnFiltersState>([])
  protected readonly columnPinning = signal<ColumnPinningState>({ start: [], end: [] })
  protected readonly columnVisibility = signal<ColumnVisibilityState>({})
  protected readonly columnOrder = signal<string[]>([
    '__selection__',
    'name',
    'department',
    'status',
  ])
  protected readonly rowSelection = signal<RowSelectionState>({})
  protected readonly pagination = signal<PaginationState>({ pageIndex: 0, pageSize: 5 })

  private report(action: string, touched: readonly string[], state: unknown): void {
    reportServer(action, touched, state, (value) => this.log.set(value))
  }

  protected readonly table = useTable(() => ({
    // 服务端模式：表格只拿当前页数据，total 仍是全量；切页时由服务端返回对应切片。
    data: remoteData.slice(
      this.pagination().pageIndex * this.pagination().pageSize,
      (this.pagination().pageIndex + 1) * this.pagination().pageSize,
    ),
    columns,
    getRowId: (row: TablePerson) => row.id,
    // 服务端模式（封装默认 manual* = true）：全部受控切片与回调归进对应组，state 不再扁平传。
    sorting: {
      state: this.sorting(),
      onSortingChange: (updater: SortingState | ((old: SortingState) => SortingState)) => {
        const before = this.sorting()
        const next = functionalUpdate(updater, before)
        this.report(
          'sort',
          touchedColumns(
            before.map((s) => s.id),
            next.map((s) => s.id),
          ),
          next,
        )
        this.sorting.set(next)
      },
    },
    columnFilters: {
      state: this.columnFilters(),
      onColumnFiltersChange: (
        updater: ColumnFiltersState | ((old: ColumnFiltersState) => ColumnFiltersState),
      ) => {
        const before = this.columnFilters()
        const next = functionalUpdate(updater, before)
        this.report(
          'filter',
          touchedColumns(
            before.map((f) => f.id),
            next.map((f) => f.id),
          ),
          next,
        )
        this.columnFilters.set(next)
      },
    },
    columnPinning: {
      state: this.columnPinning(),
      onColumnPinningChange: (
        updater: ColumnPinningState | ((old: ColumnPinningState) => ColumnPinningState),
      ) => {
        const before = this.columnPinning()
        const next = functionalUpdate(updater, before)
        const from = [...(before.start ?? []), ...(before.end ?? [])]
        const to = [...(next.start ?? []), ...(next.end ?? [])]
        this.report('pin', touchedColumns(from, to), next)
        this.columnPinning.set(next)
      },
    },
    columnVisibility: {
      state: this.columnVisibility(),
      onColumnVisibilityChange: (
        updater: ColumnVisibilityState | ((old: ColumnVisibilityState) => ColumnVisibilityState),
      ) => {
        const before = this.columnVisibility()
        const next = functionalUpdate(updater, before)
        this.report('visibility', touchedColumns(Object.keys(before), Object.keys(next)), next)
        this.columnVisibility.set(next)
      },
    },
    columnOrder: {
      state: this.columnOrder(),
      onColumnOrderChange: (updater: string[] | ((old: string[]) => string[])) => {
        const next = functionalUpdate(updater, this.columnOrder())
        this.report('order', next, next)
        this.columnOrder.set(next)
      },
    },
    // 选择列由工厂提供，关掉自动插入。
    rowSelection: {
      state: this.rowSelection(),
      onRowSelectionChange: (
        updater: RowSelectionState | ((old: RowSelectionState) => RowSelectionState),
      ) => {
        const next = functionalUpdate(updater, this.rowSelection())
        this.report(
          'select',
          Object.keys(next).filter((id) => next[id]),
          next,
        )
        this.rowSelection.set(next)
      },
    },
    pagination: {
      state: this.pagination(),
      onPaginationChange: (updater: PaginationState | ((old: PaginationState) => PaginationState)) => {
        const next = functionalUpdate(updater, this.pagination())
        this.report('paginate', [], next)
        this.pagination.set(next)
      },
    },
  }))

  protected changePage(value: PaginationValue): void {
    const next = { pageIndex: value.page - 1, pageSize: value.pageSize }
    this.report('paginate', [], next)
    this.pagination.set(next)
  }
}
