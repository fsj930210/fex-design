import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  Table,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/ui/table'
import { people, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  {
    accessorKey: 'progress',
    header: 'Progress',
    cell: ({ getValue }) => `${getValue<number>()}%`,
    meta: { align: 'end' },
  },
]

@Component({
  selector: 'direction-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './direction.html',
})
export class DirectionExample {
  protected readonly directions = ['ltr', 'rtl'] as const
  protected readonly table = useTable(() => ({
    data: people,
    columns,
    getRowId: (row) => row.id,
  }))
}
