import type { Snippet } from 'svelte'
import type { ColumnDef, RowData, TableFeatures } from '@tanstack/svelte-table'
import { renderComponent, renderSnippet } from '@tanstack/svelte-table'
import type { TableRowNumberScope } from '@fex-design/core/table/row-number-column'
import RowNumberColumnCell from './row-number-column-cell.svelte'

export interface RowNumberColumnOptions {
  id?: string
  size?: number
  /** 表头内容，默认「序号」。字符串直接渲染，snippet 自定义节点。 */
  header?: string | Snippet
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
}: RowNumberColumnOptions = {}): ColumnDef<TFeatures, TData> {
  return {
    id,
    size,
    enableSorting: false,
    enableColumnFilter: false,
    enableHiding: false,
    header:
      typeof header === 'string'
        ? header
        : () => renderSnippet(header, undefined),
    meta: { align },
    cell: ({ row }: any) =>
      renderComponent(RowNumberColumnCell, { row, scope } as never),
  } as unknown as ColumnDef<TFeatures, TData>
}
