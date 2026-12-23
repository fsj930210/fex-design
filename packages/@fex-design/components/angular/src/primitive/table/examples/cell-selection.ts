import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { filterData, type TablePerson } from './_table-data-people'
import { TableExampleRender, type TableRenderAttrs } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'progress', header: 'Progress', cell: ({ getValue }) => `${getValue<number>()}%` },
]

@Component({
  selector: 'table-cell-selection-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cell-selection.html',
})
export class TableCellSelectionExample {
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

  protected readonly getCellProps = (cell: any): TableRenderAttrs | undefined => ({
    class: cell.getIsSelected?.() ? 'bg-primary/25 ring-1 ring-inset ring-primary/50' : undefined,
    dataSelected: cell.getIsSelected?.() ? '' : undefined,
    mousedown: cell.getSelectionStartHandler?.(),
    mouseenter: cell.getSelectionExtendHandler?.(),
  })
}
