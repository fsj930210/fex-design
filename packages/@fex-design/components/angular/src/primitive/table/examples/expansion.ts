import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  getTableRowIndentStyle,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { expandTreeData, type TreePerson } from './_table-data-hierarchy'
import { TableExampleRender, type TableRenderAttrs } from './_parts/table-render'

const INDENT = 20
const EXPAND_COLUMN_ID = 'expand'

const columns: ColumnDef<typeof defaultTableFeatures, TreePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
]

@Component({
  selector: 'table-expansion-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './expansion.html',
})
export class TableExpansionExample {
  protected readonly indent = INDENT
  protected readonly table = useTable(() => ({
    data: expandTreeData,
    columns,
    getSubRows: (row: TreePerson) => row.children,
    getRowId: (row: TreePerson) => row.id,
    // 展开列用工厂列定制（id/宽度/缩进锚点），关掉自动插入；展开状态本地计算。
    expanded: { id: EXPAND_COLUMN_ID, size: 60 },
    initialState: { expanded: { 'p-01': true, 'p-01-b': true } },
  }))

  protected readonly getCellProps = (cell: any): TableRenderAttrs | undefined =>
    cell.column.id === EXPAND_COLUMN_ID || cell.column.id === 'name'
      ? { style: getTableRowIndentStyle(cell.row, { size: INDENT }) }
      : undefined
}
