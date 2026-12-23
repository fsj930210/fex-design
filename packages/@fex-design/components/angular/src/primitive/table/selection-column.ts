import { flexRenderComponent, type ColumnDef, type RowData, type TableFeatures } from '@tanstack/angular-table'
import { TableSelectionCell, TableSelectionHeaderCell } from './table-selection-cells'
import type { SelectionRowInfo, TableSelectionColumnConfig } from '@fex-design/core/table/use-table-options'

export type {
  SelectionCheckboxProps,
  SelectionRowInfo,
  TableSelectionColumnConfig,
} from '@fex-design/core/table/use-table-options'

/** 选择列配置：Angular 自定义内容为 flexRender 认识的任意节点（组件 / 模板等）。 */
export type SelectionColumnOptions = TableSelectionColumnConfig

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
}: SelectionColumnOptions = {}) {
  return {
    id,
    size,
    enableSorting: false,
    enableColumnFilter: false,
    enableHiding: false,
    meta: align === undefined ? undefined : { align },
    header: ({ table }: { table: { getIsAllRowsSelected: () => boolean } }) => {
      if (customHeader !== undefined) return customHeader
      if (hideSelectAll || type === 'radio') return null
      return flexRenderComponent(TableSelectionHeaderCell, {
        inputs: { table, getHeaderCheckboxProps } as never,
      })
    },
    cell: ({ row }: { row: { id: string; index: number; original: unknown } }) => {
      const rowInfo: SelectionRowInfo = { id: row.id, index: row.index, original: row.original }
      const checked = (row as unknown as { getIsSelected: () => boolean }).getIsSelected()
      if (customCell) return customCell(rowInfo, checked)
      return flexRenderComponent(TableSelectionCell, {
        inputs: { type, ariaLabel, getCheckboxProps },
      })
    },
  } as unknown as ColumnDef<TFeatures, TData>
}
