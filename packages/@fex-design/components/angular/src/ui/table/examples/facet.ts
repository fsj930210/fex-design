import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  Table,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/ui/table'
import { filterData, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'progress', header: 'Progress', cell: ({ getValue }) => `${getValue<number>()}%` },
]

@Component({
  selector: 'facet-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './facet.html',
})
export class FacetExample {
  protected readonly table = useTable(() => ({
    data: filterData,
    columns,
    getRowId: (row: TablePerson) => row.id,
    // 分面基于本地筛选结果计算：关掉封装默认的 manualFiltering。
    columnFilters: { manualFiltering: false },
  }))
  protected readonly statusCounts = [
    ...(this.table.getColumn('status')?.getFacetedUniqueValues().entries() ?? []),
  ]
  protected readonly progressRange = this.table.getColumn('progress')?.getFacetedMinMaxValues()
}
