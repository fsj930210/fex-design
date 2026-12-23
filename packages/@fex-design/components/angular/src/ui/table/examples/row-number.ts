import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import {
  createRowNumberColumn,
  defaultTableFeatures,
  flexRenderComponent,
  Table,
  useTable,
  type ColumnDef,
  type PaginationState,
} from '@fex-design/angular/ui/table'
import { Radio, RadioGroup, type RadioValue } from '@fex-design/angular/ui/radio'
import { CapitalizeCell } from './_parts/table-cells'
import { rowNumberData, type TablePerson } from './_table-example-utils'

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
  selector: 'row-number-example',
  standalone: true,
  imports: [Table, RadioGroup, Radio],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './row-number.html',
})
export class RowNumberExample {
  protected readonly scope = signal<'page' | 'all'>('page')
  protected readonly total = rowNumberData.length
  protected readonly pagination = signal<PaginationState>({ pageIndex: 0, pageSize: 5 })
  private readonly columns = computed<ColumnDef<typeof defaultTableFeatures, TablePerson>[]>(
    () => [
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
}
