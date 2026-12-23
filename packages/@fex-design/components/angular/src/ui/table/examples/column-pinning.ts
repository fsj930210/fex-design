import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  Table,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/ui/table'
import { pinnedColumnData, type PinnedColumnPerson } from './_table-example-utils'

// 列宽合计 1820：start 180 + 中间 1640。
const columns: ColumnDef<typeof defaultTableFeatures, PinnedColumnPerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 180 },
  { accessorKey: 'department', header: 'Department', size: 140 },
  { accessorKey: 'email', header: 'Email', size: 260 },
  { accessorKey: 'role', header: 'Role', size: 150 },
  { accessorKey: 'level', header: 'Level', size: 130 },
  { accessorKey: 'location', header: 'Location', size: 160 },
  { accessorKey: 'joined', header: 'Joined', size: 150 },
  { accessorKey: 'projects', header: 'Projects', size: 130 },
  { accessorKey: 'team', header: 'Team', size: 140 },
  { accessorKey: 'timezone', header: 'Timezone', size: 150 },
  { accessorKey: 'progress', header: 'Progress', size: 110 },
  { accessorKey: 'status', header: 'Status', size: 120 },
]

@Component({
  selector: 'column-pinning-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './column-pinning.html',
})
export class ColumnPinningExample {
  protected readonly table = useTable(() => ({
    data: pinnedColumnData,
    columns,
    getRowId: (row) => row.id,
    initialState: {
      columnPinning: { start: ['name'], end: [] },
    },
  }))
}
