import { ChangeDetectionStrategy, Component } from '@angular/core'
import { defaultTableFeatures, Table, useTable, type ColumnDef } from '@fex-design/angular/ui/table'
import { filterData, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'progress', header: 'Progress', cell: ({ getValue }) => `${getValue<number>()}%` },
]

@Component({
  selector: 'cell-selection-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cell-selection.html',
})
export class CellSelectionExample {
  protected readonly table = useTable(() => ({
    data: filterData,
    columns,
    getRowId: (row: TablePerson) => row.id,
    // initialState 给一块初始选区，点击/拖拽后由 feature 的 atom 接管。
    initialState: {
      cellSelection: [
        {
          anchorColumnId: 'department',
          anchorRowId: 'f-02',
          focusColumnId: 'status',
          focusRowId: 'f-03',
        },
      ],
    },
  }))

  protected readonly cellAttrs = (cell: any) => ({
    'data-selected': cell.getIsSelected?.() ? '' : undefined,
    className: cell.getIsSelected?.() ? 'bg-primary/25 ring-1 ring-inset ring-primary/50' : undefined,
    onMouseDown: cell.getSelectionStartHandler?.(),
    onMouseEnter: cell.getSelectionExtendHandler?.(),
  })
}
