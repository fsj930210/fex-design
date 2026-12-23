import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import {
  defaultTableFeatures,
  flexRenderComponent,
  useTable,
  type ColumnDef,
  type PaginationState,
} from '@fex-design/angular/primitive/table'
import { CapitalizeCell, TabularCell } from './_parts/table-cells'
import { TablePaginationBar } from './_parts/pagination-bar'
import { paginationData, type TablePerson } from './_table-data-people'
import { TableExampleRender } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  { accessorKey: 'department', header: 'Department', size: 150 },
  {
    accessorKey: 'status',
    header: 'Status',
    size: 110,
    cell: ({ getValue }) =>
      flexRenderComponent(CapitalizeCell, { inputs: { text: getValue<string>() } }),
  },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 90,
    cell: ({ getValue }) =>
      flexRenderComponent(TabularCell, { inputs: { text: `${getValue<number>()}%` } }),
  },
]

/** TanStack 的 OnChangeFn 更新器可能是函数；本地等价实现，示例不依赖 tanstack 值导入。 */
function functionalUpdate<T>(updater: T | ((old: T) => T), current: T): T {
  return typeof updater === 'function' ? (updater as (old: T) => T)(current) : updater
}

@Component({
  selector: 'table-pagination-example',
  standalone: true,
  imports: [TableExampleRender, TablePaginationBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagination.html',
})
export class TablePaginationExample {
  // One state object drives both the table and the pagination bar, so the two can never disagree
  // about which page is showing. `pageIndex` is 0-based (TanStack), `page` is 1-based (pagination).
  protected readonly pagination = signal<PaginationState>({ pageIndex: 0, pageSize: 5 })
  protected readonly total = paginationData.length
  protected readonly table = useTable(() => ({
    data: paginationData,
    columns,
    getRowId: (row: TablePerson) => row.id,
    // 客户端本地分页：关掉封装默认的 manualPagination。
    pagination: {
      manualPagination: false,
      state: this.pagination(),
      onPaginationChange: (updater: PaginationState | ((old: PaginationState) => PaginationState)) =>
        this.pagination.update((previous) => functionalUpdate(updater, previous)),
    },
  }))

  protected changePage(value: { page: number; pageSize: number }): void {
    this.pagination.set({ pageIndex: value.page - 1, pageSize: value.pageSize })
  }
}
