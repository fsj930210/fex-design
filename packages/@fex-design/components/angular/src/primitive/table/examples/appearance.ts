import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { people, type TablePerson } from './_table-data-core'
import { TableExampleRender } from './_parts/table-render'

// 对齐写在列的 `meta.align` 上，表头与单元格一起生效；单个格子特例用 `TableCell align`。
const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200, meta: { align: 'start' } },
  { accessorKey: 'department', header: 'Department', size: 160 },
  { accessorKey: 'status', header: 'Status', size: 120, meta: { align: 'center' } },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 120,
    meta: { align: 'end' },
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

@Component({
  selector: 'table-appearance-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './appearance.html',
})
export class TableAppearanceExample {
  protected readonly table = useTable(() => ({
    data: people,
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))
}
