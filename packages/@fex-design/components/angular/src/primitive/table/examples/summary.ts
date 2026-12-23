import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  getTableColumnPinStyles,
  TableCell,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { mergeStyle } from '@fex-design/angular/signals/merge-style'
import { tablePinnedCellClassName } from '@fex-design/components-styles/table'
import { summaryData, type TablePerson } from './_table-data-people'
import { TableExampleRender } from './_parts/table-render'

// 合计行的列宽不另写一套：`TableColGroup` 已经声明了每列宽度，表尾单元格只要按同样的顺序、
// 同样的 `colSpan` 排，宽度与表头就自动对齐。列宽合计要大于预览宽度，横向滚动时才能看出
// 合计行里固定列的那一格跟着 pinned 一起停住。
const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 300 },
  { accessorKey: 'department', header: 'Department', size: 240 },
  { accessorKey: 'status', header: 'Status', size: 200 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 200,
    meta: { align: 'end' },
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

@Component({
  selector: 'table-summary-example',
  standalone: true,
  imports: [TableExampleRender, TableCell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './summary.html',
})
export class TableSummaryExample {
  protected readonly tablePinnedCellClassName = tablePinnedCellClassName
  protected readonly table = useTable(() => ({
    data: summaryData,
    columns,
    getRowId: (row: TablePerson) => row.id,
    initialState: { columnPinning: { start: ['name'], end: [] } },
  }))

  protected summary(): {
    total: number
    average: number
    pinStyle: string | undefined
  } {
    const rows = this.table.getRowModel().rows
    const total = rows.reduce((sum, row) => sum + (row.original as TablePerson).progress, 0)
    const average = rows.length === 0 ? 0 : Math.round(total / rows.length)
    const pinnedColumn = this.table.getColumn('name')
    // 固定列的合计单元格必须自己带 sticky 偏移与不透明底：`TableFooter` 只负责语义容器，
    // 拍平成一行的合计不会自动跟列一起固定。
    return {
      total: rows.length,
      average,
      pinStyle:
      pinnedColumn === undefined ? undefined : mergeStyle(getTableColumnPinStyles(pinnedColumn)),
    }
  }
}
