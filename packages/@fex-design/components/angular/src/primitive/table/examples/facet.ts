import { ChangeDetectionStrategy, Component } from '@angular/core'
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
  selector: 'table-facet-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './facet.html',
})
export class TableFacetExample {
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
  protected readonly statusEntries = this.statusCounts.map(([value, count]) => ({
    value: String(value),
    count,
  }))
  protected readonly progressRange = this.table.getColumn('progress')?.getFacetedMinMaxValues()
  protected readonly progressText = this.progressRange
    ? `${this.progressRange[0]}–${this.progressRange[1]}`
    : '—'
}
