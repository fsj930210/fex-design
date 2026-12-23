import { ChangeDetectionStrategy, Component } from '@angular/core'
import type { VirtualColumnWindow } from '@fex-design/core/table/use-table-options'
import {
  defaultTableFeatures,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  TableColumnVirtualizer,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  TableVirtualBody,
  useTable,
  FlexRender,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { virtualData, type TablePerson } from './_table-data-people'
import { TableColGroup } from './_parts/table-col-group'

const COLS = 30
const COL_WIDTH = 140

// 列宽来自 column sizing feature（封装已预绑，`size` 的类型和 `column.getSize()` 都由它提供）。
const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  ...Array.from({ length: COLS }, (_, index) => ({
    id: `metric-${index}`,
    header: `Metric ${index + 1}`,
    accessorFn: (row: TablePerson) => (row.progress + index) % 100,
    size: COL_WIDTH,
  })),
]

/** 列虚拟的前提：每列宽度确定。这里 30 个指标列各 140px，横向滚动浏览。 */
@Component({
  selector: 'table-virtual-columns-example',
  standalone: true,
  imports: [
    TableRoot,
    TableHeader,
    TableHead,
    TableRow,
    TableVirtualBody,
    TableColumnVirtualizer,
    TableColGroup,
    FlexRender,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './virtual-columns.html',
})
export class TableVirtualColumnsExample {
  protected readonly cols = COLS
  protected readonly colWidth = COL_WIDTH
  protected readonly table = useTable(() => ({
    data: virtualData.slice(0, 30),
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))
  protected readonly leafColumns = () => getTableOrderedLeafColumns(this.table)
  protected readonly headerGroups = () => this.table.getHeaderGroups()
  protected readonly tableRows = () => this.table.getRowModel().rows
  protected readonly columnWidths = () =>
    this.leafColumns().map((column: any) => column.getSize?.() ?? column.columnDef?.size ?? 150)
  protected readonly itemKey = (_: number, row: { id: string }) => row.id

  protected headerIndex(header: any): number {
    return this.leafColumns().findIndex((column: any) => column.id === header.column?.id)
  }

  protected visibleHeaders(headers: any[], window?: VirtualColumnWindow): any[] {
    if (!window?.virtualized) return headers
    return headers.filter((header) => {
      const index = this.headerIndex(header)
      return index >= window.start && index < window.end
    })
  }

  protected visibleCells(row: any, window?: VirtualColumnWindow): any[] {
    const cells = getTableVisibleCells(this.table, row)
    return window?.virtualized ? cells.slice(window.start, window.end) : cells
  }
}
