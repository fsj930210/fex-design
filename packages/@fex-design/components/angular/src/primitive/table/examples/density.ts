import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import type { TableDensity } from '@fex-design/core/table/density'
import { people, type TablePerson } from './_table-data-core'
import { TableExampleRender } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  { accessorKey: 'department', header: 'Department', size: 160 },
  { accessorKey: 'status', header: 'Status', size: 120 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 120,
    meta: { align: 'end' },
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

// 三档只改容器上的三个变量：行高、横向内边距、纵向内边距。`md` 就是默认值，
// 所以老表格不传 `density` 时和以前完全一致。
const densities: Array<{ value: TableDensity; label: string }> = [
  { value: 'sm', label: 'sm · 32px 行高' },
  { value: 'md', label: 'md · 40px 行高（默认）' },
  { value: 'lg', label: 'lg · 48px 行高' },
]

@Component({
  selector: 'table-density-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './density.html',
})
export class TableDensityExample {
  protected readonly densities = densities
  protected readonly table = useTable(() => ({
    data: people,
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))
}
