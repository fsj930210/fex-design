import { ChangeDetectionStrategy, Component } from '@angular/core'
import { defaultTableFeatures, Table, useTable, type ColumnDef } from '@fex-design/angular/ui/table'
import { virtualData, type TablePerson } from './_table-example-utils'

const COLS = 30
const COL_WIDTH = 140

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  ...Array.from({ length: COLS }, (_, index) => ({
    id: `metric-${index}`,
    header: `Metric ${index + 1}`,
    accessorFn: (row: TablePerson) => (row.progress + index) % 100,
    size: COL_WIDTH,
  })),
]

@Component({
  selector: 'virtual-columns-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './virtual-columns.html',
})
export class VirtualColumnsExample {
  protected readonly cols = COLS
  protected readonly colWidth = COL_WIDTH
  protected readonly scroll = { x: (COLS + 1) * COL_WIDTH, y: 320 }
  protected readonly virtual = { columns: true }
  protected readonly table = useTable(() => ({
    data: virtualData.slice(0, 30),
    columns,
    getRowId: (row) => row.id,
  }))
}
