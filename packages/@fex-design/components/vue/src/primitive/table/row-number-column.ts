import type { ColumnDef, RowData, TableFeatures } from '@tanstack/vue-table'
import type { VNodeChild } from 'vue'
import { h } from 'vue'
import {
  getTableRowNumber,
  type TableRowNumberOptions,
  type TableRowNumberScope,
} from '@fex-design/core/table/row-number-column'

export interface RowNumberColumnOptions {
  id?: string
  size?: number
  /** 表头内容，默认「序号」。 */
  header?: VNodeChild
  /**
   * `page`（默认）每页从 1 重新数，翻页后重新开始；
   * `all` 跨页连续，一直数到最后一条数据。
   */
  scope?: TableRowNumberScope
  /** 列内容水平对齐；走列的 `meta.align`，默认居中。 */
  align?: 'start' | 'center' | 'end'
}

/** 单元格只用到行序号和分页状态，不把整个分页 feature 的类型压给调用方。 */
interface RowNumberCellContext {
  row: { index: number; getDisplayIndex: () => number }
  table: { atoms?: { pagination?: { get: () => TableRowNumberOptions['pagination'] } } }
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
    cell: ({ row, table }: RowNumberCellContext): VNodeChild => {
      const pagination = table.atoms?.pagination?.get()
      // `getDisplayIndex()` 在行不在分页前的展示模型里时返回 -1（例如行被固定），退回原始下标。
      const displayIndex = row.getDisplayIndex()
      return h('span', { class: 'tabular-nums text-muted-foreground' }, [
        getTableRowNumber(
          displayIndex < 0 ? row.index : displayIndex,
          pagination ? { scope, pagination } : { scope },
        ),
      ])
    },
  } as unknown as ColumnDef<TFeatures, TData>
}
