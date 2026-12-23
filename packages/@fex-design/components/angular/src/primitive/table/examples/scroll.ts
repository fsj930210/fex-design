import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { scrollData, type ScrollRow } from './_table-data-scroll'
import { TableExampleRender } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, ScrollRow>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  { accessorKey: 'department', header: 'Department', size: 170 },
  { accessorKey: 'role', header: 'Role', size: 180 },
  { accessorKey: 'email', header: 'Email', size: 240 },
  { accessorKey: 'location', header: 'Location', size: 160 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 160,
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
  { accessorKey: 'phone', header: 'Phone', size: 190 },
  { accessorKey: 'manager', header: 'Manager', size: 200 },
  { accessorKey: 'started', header: 'Started', size: 150 },
]

@Component({
  selector: 'table-scroll-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './scroll.html',
})
export class TableScrollExample {
  protected readonly table = useTable(() => ({
    data: scrollData,
    columns,
    getRowId: (row: ScrollRow) => row.id,
  }))
}
