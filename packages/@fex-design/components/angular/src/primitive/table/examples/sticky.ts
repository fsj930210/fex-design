import { ChangeDetectionStrategy, Component, computed } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { stickyData, type TablePerson } from './_table-data-people'
import { TableCell, TableRow } from '@fex-design/angular/primitive/table'
import { TableExampleRender } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 220 },
  { accessorKey: 'department', header: 'Department', size: 180 },
  { accessorKey: 'status', header: 'Status', size: 160 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 140,
    meta: { align: 'end' },
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

@Component({
  selector: 'table-sticky-example',
  standalone: true,
  imports: [TableExampleRender, TableRow, TableCell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sticky.html',
})
export class TableStickyExample {
  protected readonly table = useTable(() => ({
    data: stickyData,
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))
  protected readonly average = computed(() => {
    const rows = this.table.getRowModel().rows
    return rows.length === 0
      ? 0
      : Math.round(
          rows.reduce((sum, row) => sum + (row.original as TablePerson).progress, 0) / rows.length,
        )
  })
}
