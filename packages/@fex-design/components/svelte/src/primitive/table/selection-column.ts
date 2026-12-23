import type { Snippet } from 'svelte'
import type { ColumnDef, RowData, TableFeatures } from '@tanstack/svelte-table'
import { renderComponent } from '@tanstack/svelte-table'
import type { TableSelectionColumnConfig } from '@fex-design/core/table/use-table-options'
import type { TableColumnAlign } from './helpers/table-align'
import SelectionColumnCell from './selection-column-cell.svelte'
import SelectionColumnHeader from './selection-column-header.svelte'

export type {
  SelectionCheckboxProps,
  SelectionRowInfo,
  TableSelectionColumnConfig,
} from '@fex-design/core/table/use-table-options'

/**
 * 选择列配置：渲染节点为 Snippet 的实例化。表头额外允许字符串
 * （沿用自定义表头的既有口径），对齐用 Svelte 的 TableColumnAlign。
 */
export type SelectionColumnOptions = TableSelectionColumnConfig<Snippet> & {
  header?: Snippet | string
  align?: TableColumnAlign
}

export function createSelectionColumn<TFeatures extends TableFeatures, TData extends RowData>({
  id = '__selection__',
  type = 'checkbox',
  size = 40,
  ariaLabel = 'Select row',
  hideSelectAll = false,
  header: customHeader,
  getCheckboxProps,
  getHeaderCheckboxProps,
  cell: customCell,
  align,
}: SelectionColumnOptions = {}): ColumnDef<TFeatures, TData> {
  return {
    id,
    size,
    enableSorting: false,
    enableColumnFilter: false,
    enableHiding: false,
    meta: align === undefined ? undefined : { align },
    header: ({ table }: any) =>
      renderComponent(SelectionColumnHeader, {
        table,
        type,
        hideSelectAll,
        header: customHeader,
        getHeaderCheckboxProps,
      } as never),
    cell: ({ row }: any) =>
      renderComponent(SelectionColumnCell, {
        row,
        type,
        ariaLabel,
        getCheckboxProps,
        cell: customCell,
      } as never),
  } as unknown as ColumnDef<TFeatures, TData>
}
