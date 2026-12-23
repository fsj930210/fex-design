import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { InputControl, InputRoot } from '@fex-design/angular/primitive/input'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { filterData, type TablePerson } from './_table-data-people'
import { TableExampleRender } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'progress', header: 'Progress', cell: ({ getValue }) => `${getValue<number>()}%` },
]

@Component({
  selector: 'table-global-filter-example',
  standalone: true,
  imports: [TableExampleRender, InputRoot, InputControl],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './global-filter.html',
})
export class TableGlobalFilterExample {
  protected readonly value = signal('')
  protected readonly table = useTable(() => ({
    data: filterData,
    columns,
    getRowId: (row: TablePerson) => row.id,
    // 全局筛选与列筛选共用 manualFiltering；这里要本地算，显式改回 false。
    columnFilters: { manualFiltering: false },
    globalFilter: { globalFilterFn: 'includesString', state: this.value() },
  }))

  protected setValue(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value)
  }
}
