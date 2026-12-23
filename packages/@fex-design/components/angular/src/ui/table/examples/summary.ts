import { ChangeDetectionStrategy, Component } from '@angular/core'
import { tablePinnedCellClassName } from '@fex-design/components-styles/table'
import {
  defaultTableFeatures,
  Table,
  getTableColumnPinStyles,
  useTable,
  type ColumnDef,
  type TableFooterConfig,
} from '@fex-design/angular/ui/table'
import { summaryData, type TablePerson } from './_table-example-utils'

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
  selector: 'summary-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './summary.html',
})
export class SummaryExample {
  protected readonly table = useTable(() => ({
    data: summaryData,
    columns,
    getRowId: (row) => row.id,
    initialState: { columnPinning: { start: ['name'], end: [] } },
  }))
  private readonly rows = this.table.getRowModel().rows
  private readonly total = this.rows.reduce((sum, row) => sum + row.original.progress, 0)
  private readonly average = this.rows.length === 0 ? 0 : Math.round(this.total / this.rows.length)
  // 固定列的合计单元格必须自己带 sticky 偏移与不透明底：`TableFooter` 只负责语义容器，
  // 拍平成一行的合计不会自动跟列一起固定。
  private readonly pinnedColumn = this.table.getColumn('name')
  protected readonly footer: TableFooterConfig = {
    rows: [
      [
        {
          content: `Total · ${this.rows.length} rows`,
          colSpan: 1,
          className: tablePinnedCellClassName,
          ...(this.pinnedColumn === undefined
            ? {}
            : { style: getTableColumnPinStyles(this.pinnedColumn) }),
        },
        { content: 'Average progress', colSpan: 2, className: 'truncate' },
        { content: `${this.average}%`, align: 'end' },
      ],
    ],
  }
}
