import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  flexRenderComponent,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { PinRowCell } from './_parts/table-cells'
import { rowPinData, type PinnedRowPerson } from './_table-data-records'
import { TableExampleRender } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, PinnedRowPerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 180 },
  { accessorKey: 'department', header: 'Department', size: 160 },
  { accessorKey: 'role', header: 'Role', size: 175 },
  { accessorKey: 'location', header: 'Location', size: 150 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 115,
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
  {
    id: 'pin',
    header: '',
    size: 64,
    cell: ({ row }) =>
      flexRenderComponent(PinRowCell, {
        inputs: {
          pinned: row.getIsPinned(),
          name: row.original.name,
          onToggle: () => row.pin(row.getIsPinned() ? false : 'top'),
        },
      }),
  },
]

@Component({
  selector: 'table-row-pinning-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './row-pinning.html',
})
export class TableRowPinningExample {
  protected readonly table = useTable(() => ({
    data: rowPinData,
    columns,
    getRowId: (row: PinnedRowPerson) => row.id,
    initialState: {
      // 两行固定到顶部会按 pin 顺序堆叠，底部固定从下往上排。
      rowPinning: { top: ['r-02', 'r-11'], bottom: ['r-14'] },
    },
  }))
}
