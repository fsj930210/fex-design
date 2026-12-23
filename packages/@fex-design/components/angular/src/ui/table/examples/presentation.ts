import { ChangeDetectionStrategy, Component } from '@angular/core'
import { defaultTableFeatures, Table, useTable, type ColumnDef } from '@fex-design/angular/ui/table'
import { people, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
]

@Component({
  selector: 'presentation-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './presentation.html',
})
export class PresentationExample {
  protected readonly table = useTable(() => ({
    data: people,
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))
  protected readonly emptyTable = useTable(() => ({
    data: [],
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))
  protected readonly loadingTable = useTable(() => ({
    data: people,
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))
}
