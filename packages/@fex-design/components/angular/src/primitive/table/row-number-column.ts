import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core'
import { injectFlexRenderContext, flexRenderComponent, type ColumnDef, type RowData, type TableFeatures } from '@tanstack/angular-table'
import {
  getTableRowNumber,
  type TableRowNumberOptions,
  type TableRowNumberScope,
} from '@fex-design/core/table/row-number-column'

type RowNumberCellContext = {
  row: { index: number; getDisplayIndex: () => number }
  table: { atoms?: { pagination?: { get: () => TableRowNumberOptions['pagination'] } } }
}

@Component({
  selector: 'span[tableRowNumberCell]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  templateUrl: './table-row-number-cell.html',
})
export class TableRowNumberCell {
  protected readonly ctx = injectFlexRenderContext<RowNumberCellContext>()
  readonly scope = input<TableRowNumberScope>('page')

  text() {
    const pagination = this.ctx.table.atoms?.pagination?.get()
    const displayIndex = this.ctx.row.getDisplayIndex()
    return getTableRowNumber(
      displayIndex < 0 ? this.ctx.row.index : displayIndex,
      pagination ? { scope: this.scope(), pagination } : { scope: this.scope() },
    )
  }
}

export interface RowNumberColumnOptions {
  id?: string
  size?: number
  /** 表头内容，默认「序号」。 */
  header?: unknown
  /**
   * `page`（默认）每页从 1 重新数，翻页后重新开始；
   * `all` 跨页连续，一直数到最后一条数据。
   */
  scope?: TableRowNumberScope
  /** 列内容水平对齐；走列的 `meta.align`，默认居中。 */
  align?: 'start' | 'center' | 'end'
}

export function createRowNumberColumn<TFeatures extends TableFeatures, TData extends RowData>({
  id = '__row_number__',
  size = 56,
  header = '序号',
  scope = 'page',
  align = 'center',
}: RowNumberColumnOptions = {}) {
  return {
    id,
    size,
    enableSorting: false,
    enableColumnFilter: false,
    enableHiding: false,
    header,
    meta: { align },
    cell: () => flexRenderComponent(TableRowNumberCell, { inputs: { scope } }),
  } as unknown as ColumnDef<TFeatures, TData>
}
