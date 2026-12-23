import { ChangeDetectionStrategy, Component } from '@angular/core'
import { defaultTableFeatures, Table, useTable, type ColumnDef } from '@fex-design/angular/ui/table'
import { people, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  {
    header: 'Identity',
    columns: [
      { accessorKey: 'name', header: 'Name' },
      { accessorKey: 'department', header: 'Department' },
    ],
  },
  {
    header: 'Work metrics',
    columns: [
      { accessorKey: 'status', header: 'Status' },
      { accessorKey: 'progress', header: 'Progress' },
    ],
  },
]

@Component({
  selector: 'header-grouping-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header-grouping.html',
})
export class HeaderGroupingExample {
  protected readonly table = useTable(() => ({
    data: people,
    columns,
    getRowId: (row) => row.id,
  }))
}
