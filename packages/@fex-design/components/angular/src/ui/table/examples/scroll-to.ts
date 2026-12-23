import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core'
import { defaultTableFeatures, Table, useTable, type ColumnDef } from '@fex-design/angular/ui/table'
import { Button } from '@fex-design/angular/ui/button'
import { scrollToData, type ScrollToRow } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, ScrollToRow>[] = [
  { accessorKey: 'name', header: 'Name', size: 230 },
  { accessorKey: 'department', header: 'Department', size: 190 },
  { accessorKey: 'role', header: 'Role', size: 210 },
  { accessorKey: 'email', header: 'Email', size: 300 },
  { accessorKey: 'location', header: 'Location', size: 190 },
  { accessorKey: 'status', header: 'Status', size: 150 },
  { accessorKey: 'started', header: 'Started', size: 180 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 150,
    meta: { align: 'end' },
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

// 列宽合计 1600：比文档正文宽，横向才有真实的可滚区间——`scrollTo` 只能滚到内容边界，
// 内容不比容器宽时 `scrollLeft` 永远是 0，按钮看起来就像"没反应"。
const CONTENT_WIDTH = 1600
// 行高由 density 决定，这里固定 40px（md），用来把「第 N 行」换算成 scrollTop。
const ROW_HEIGHT = 40

@Component({
  selector: 'scroll-to-example',
  standalone: true,
  imports: [Table, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './scroll-to.html',
})
export class ScrollToExample {
  protected readonly contentWidth = CONTENT_WIDTH
  protected readonly position = signal({ top: 0, left: 0 })
  protected readonly table = useTable(() => ({
    data: scrollToData,
    columns,
    getRowId: (row) => row.id,
  }))
  // 组件的模板引用拿到 Table 句柄，命令式滚动走组件方法，不接触内部视口。
  private readonly tableRef = viewChild.required('tableRef', { read: Table })

  protected rounded(value: number): number {
    return Math.round(value)
  }

  protected scrollToRow(index: number): void {
    this.tableRef().scrollTo({ top: index * ROW_HEIGHT, behavior: 'smooth' })
  }

  // 滚到边界用有限大数 Number.MAX_SAFE_INTEGER，浏览器会 clamp；别用 Infinity，Chromium 会当成 0。
  protected scrollToEdge(edge: 'top' | 'bottom' | 'start' | 'end'): void {
    const targets = {
      top: { top: 0 },
      bottom: { top: Number.MAX_SAFE_INTEGER },
      start: { left: 0 },
      end: { left: Number.MAX_SAFE_INTEGER },
    }
    this.tableRef().scrollTo({ ...targets[edge], behavior: 'smooth' })
  }
}
