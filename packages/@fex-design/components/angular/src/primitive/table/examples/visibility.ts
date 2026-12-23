import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  TableColumnsPanel,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { managedPeople, type ManagedPerson } from './_table-data-core'
import { TableExampleRender } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, ManagedPerson>[] = [
  {
    header: 'Identity',
    columns: [
      { accessorKey: 'name', header: 'Name' },
      { accessorKey: 'role', header: 'Role' },
      { accessorKey: 'email', header: 'Email' },
    ],
  },
  {
    header: 'Organization',
    columns: [
      { accessorKey: 'department', header: 'Department' },
      { accessorKey: 'location', header: 'Location' },
    ],
  },
  {
    header: 'Work',
    columns: [
      { accessorKey: 'status', header: 'Status' },
      { accessorKey: 'progress', header: 'Progress' },
    ],
  },
]

@Component({
  selector: 'table-visibility-example',
  standalone: true,
  imports: [TableExampleRender, TableColumnsPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './visibility.html',
})
export class TableVisibilityExample {
  protected readonly table = useTable(() => ({
    data: managedPeople,
    columns,
    getRowId: (row: ManagedPerson) => row.id,
  }))
}
