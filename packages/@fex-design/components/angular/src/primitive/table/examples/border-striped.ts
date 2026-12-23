import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxLabel,
  CheckboxRoot,
} from '@fex-design/angular/primitive/checkbox'
import { managedPeople, type ManagedPerson } from './_table-data-core'
import { TableExampleRender } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, ManagedPerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  { accessorKey: 'department', header: 'Department', size: 170 },
  { accessorKey: 'location', header: 'Location', size: 160 },
  { accessorKey: 'status', header: 'Status', size: 130 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 140,
    meta: { align: 'end' },
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

@Component({
  selector: 'table-border-striped-example',
  standalone: true,
  imports: [
    TableExampleRender,
    CheckboxRoot,
    CheckboxControl,
    CheckboxIndicator,
    CheckboxLabel,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './border-striped.html',
})
export class TableBorderStripedExample {
  protected readonly border = signal(false)
  protected readonly striped = signal(true)
  protected readonly table = useTable(() => ({
    data: managedPeople,
    columns,
    getRowId: (row: ManagedPerson) => row.id,
  }))
}
