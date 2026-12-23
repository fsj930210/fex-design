import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  Table,
  TableColumnsPanel,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/ui/table'
import { managedPeople, type ManagedPerson } from './_table-example-utils'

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
  selector: 'visibility-example',
  standalone: true,
  imports: [Table, TableColumnsPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './visibility.html',
})
export class VisibilityExample {
  protected readonly table = useTable(() => ({
    data: managedPeople,
    columns,
    getRowId: (row) => row.id,
  }))
}
