import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import {
  defaultTableFeatures,
  Table,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/ui/table'
import { Input } from '@fex-design/angular/ui/input'
import { filterData, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'progress', header: 'Progress', cell: ({ getValue }) => `${getValue<number>()}%` },
]

@Component({
  selector: 'global-filter-example',
  standalone: true,
  imports: [Table, Input],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './global-filter.html',
})
export class GlobalFilterExample {
  protected readonly value = signal('')
  protected readonly table = useTable(() => ({
    data: filterData,
    columns,
    getRowId: (row: TablePerson) => row.id,
    // 全局筛选与列筛选共用 manualFiltering；这里要本地算，显式改回 false。
    columnFilters: { manualFiltering: false },
    globalFilter: { globalFilterFn: 'includesString', state: this.value() },
  }))
}
