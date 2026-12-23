import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  getTableRowIndentStyle,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { getTableExpandedRowIds, getTableSubRows } from '@fex-design/core/table/tree'
import { treeTableData, type Team } from './_table-data-hierarchy'
import { TableExampleRender, type TableRenderAttrs } from './_parts/table-render'

const INDENT = 20
const EXPAND_COLUMN_ID = 'expand'

const columns: ColumnDef<typeof defaultTableFeatures, Team>[] = [
  { accessorKey: 'name', header: 'Team', size: 260 },
  { accessorKey: 'lead', header: 'Lead', size: 180 },
  { accessorKey: 'headcount', header: 'Headcount', size: 120, meta: { align: 'end' } },
]

@Component({
  selector: 'table-tree-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tree.html',
})
export class TableTreeExample {
  protected readonly indent = INDENT
  protected readonly table = useTable(() => ({
    data: treeTableData,
    columns,
    getSubRows: (row: Team) => getTableSubRows(row),
    getRowId: (row: Team) => row.id,
    // 展开列用工厂列定制（id/宽度/缩进锚点），关掉自动插入；展开状态本地计算。
    expanded: { id: EXPAND_COLUMN_ID, size: 60 },
    // `expanded: true` 会展开全部层级；只展开第一层就用 id 集合（antd `defaultExpandAllRows` 的等价物）。
    initialState: { expanded: getTableExpandedRowIds(treeTableData, { maxDepth: 1 }) },
  }))

  protected readonly getRowProps = (row: any): TableRenderAttrs => ({
    class: row.getCanExpand() ? 'cursor-pointer' : undefined,
    click: (event: MouseEvent) => {
      if (!row.getCanExpand()) return
      if ((event.target as HTMLElement).closest('button')) return
      row.toggleExpanded()
    },
  })

  protected readonly getCellProps = (cell: any): TableRenderAttrs | undefined =>
    cell.column.id === EXPAND_COLUMN_ID || cell.column.id === 'name'
      ? { style: getTableRowIndentStyle(cell.row, { size: INDENT }) }
      : undefined
}
