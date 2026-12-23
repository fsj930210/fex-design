import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import {
  createRowNumberColumn,
  defaultTableFeatures,
  flexRenderComponent,
  useTable,
  type ColumnDef,
  type PaginationState,
} from '@fex-design/angular/primitive/table'
import { Radio, RadioGroup, type RadioValue } from '@fex-design/angular/primitive/radio'
import { CapitalizeCell } from './_parts/table-cells'
import { TablePaginationBar } from './_parts/pagination-bar'
import { rowNumberData, type TablePerson } from './_table-data-people'
import { TableExampleRender } from './_parts/table-render'

const dataColumns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 190 },
  { accessorKey: 'department', header: 'Department', size: 150 },
  {
    accessorKey: 'status',
    header: 'Status',
    size: 110,
    cell: ({ getValue }) =>
      flexRenderComponent(CapitalizeCell, { inputs: { text: getValue<string>() } }),
  },
]

/** TanStack 的 OnChangeFn 更新器可能是函数；本地等价实现，示例不依赖 tanstack 值导入。 */
function functionalUpdate<T>(updater: T | ((old: T) => T), current: T): T {
  return typeof updater === 'function' ? (updater as (old: T) => T)(current) : updater
}

@Component({
  selector: 'table-row-number-example',
  standalone: true,
  imports: [TableExampleRender, RadioGroup, Radio, TablePaginationBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './row-number.html',
})
export class TableRowNumberExample {
  protected readonly scope = signal<'page' | 'all'>('page')
  protected readonly total = rowNumberData.length
  protected readonly pagination = signal<PaginationState>({ pageIndex: 0, pageSize: 5 })
  private readonly columns = computed<ColumnDef<typeof defaultTableFeatures, TablePerson>[]>(
    () => [
      // 序号列：默认当页从 1 重新数，`scope: 'all'` 跨页连续。
      createRowNumberColumn<typeof defaultTableFeatures, TablePerson>({ scope: this.scope() }),
      ...dataColumns,
    ],
  )
  protected readonly table = useTable(() => ({
    data: rowNumberData,
    columns: this.columns(),
    getRowId: (row: TablePerson) => row.id,
    // 序号列由工厂提供（scope 切换），本例不传 rowNumber 组，避免自动插入第二列；客户端本地分页。
    pagination: {
      manualPagination: false,
      state: this.pagination(),
      onPaginationChange: (updater: PaginationState | ((old: PaginationState) => PaginationState)) =>
        this.pagination.update((previous) => functionalUpdate(updater, previous)),
    },
  }))

  protected setScope(value: RadioValue): void {
    if (value === 'page' || value === 'all') this.scope.set(value)
  }

  protected changePage(value: { page: number; pageSize: number }): void {
    this.pagination.set({ pageIndex: value.page - 1, pageSize: value.pageSize })
  }
}
