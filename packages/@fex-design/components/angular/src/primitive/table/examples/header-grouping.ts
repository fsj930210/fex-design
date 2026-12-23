import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { people, type TablePerson } from './_table-data-core'
import { TableExampleRender } from './_parts/table-render'

@Component({
  selector: 'table-header-grouping-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header-grouping.html',
})
export class TableHeaderGroupingExample {
  protected readonly table = useTable(() => {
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
    return { data: people, columns, getRowId: (row: TablePerson) => row.id }
  })
}
