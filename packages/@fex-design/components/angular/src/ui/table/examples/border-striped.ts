import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import {
  defaultTableFeatures,
  Table,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/ui/table'
import { Checkbox } from '@fex-design/angular/ui/checkbox'
import { managedPeople, type ManagedPerson } from './_table-example-utils'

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
  selector: 'border-striped-example',
  standalone: true,
  imports: [Table, Checkbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './border-striped.html',
})
export class BorderStripedExample {
  protected readonly table = useTable(() => ({
    data: managedPeople,
    columns,
    getRowId: (row) => row.id,
  }))
  protected readonly border = signal(false)
  protected readonly striped = signal(true)

  protected setBorder(event: Event): void {
    this.border.set((event.target as HTMLInputElement).checked)
  }

  protected setStriped(event: Event): void {
    this.striped.set((event.target as HTMLInputElement).checked)
  }
}
