import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  Table,
  useTable,
  type ColumnDef,
  type TableFooterConfig,
} from '@fex-design/angular/ui/table'
import { stickyData, type TablePerson } from './_table-example-utils'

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
  selector: 'sticky-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sticky.html',
})
export class StickyExample {
  protected readonly table = useTable(() => ({
    data: stickyData,
    columns,
    getRowId: (row) => row.id,
  }))
  private readonly rows = this.table.getRowModel().rows
  private readonly average =
    this.rows.length === 0
      ? 0
      : Math.round(this.rows.reduce((sum, row) => sum + row.original.progress, 0) / this.rows.length)
  protected readonly footer: TableFooterConfig = {
    rows: [
      [
        { content: '合计行吸底（TableFooter sticky）', colSpan: 3 },
        { content: `${this.average}%`, align: 'end' },
      ],
    ],
  }
}
