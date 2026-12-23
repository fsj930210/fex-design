import type { ColumnDef, RowData, TableFeatures } from '@tanstack/react-table'
import { CheckboxControl, CheckboxIndicator, CheckboxRoot } from '../checkbox'
import { Radio, RadioGroup } from '../radio'
import type { ReactNode } from 'react'
import type { SelectionRowInfo } from '@fex-design/core/table/use-table-options'
import type { TableSelectionColumnConfig } from '@fex-design/core/table/use-table-options'

export type {
  SelectionCheckboxProps,
  SelectionRowInfo,
  TableSelectionColumnConfig,
} from '@fex-design/core/table/use-table-options'

/** 选择列配置：渲染节点为 ReactNode 的实例化。 */
export type SelectionColumnOptions = TableSelectionColumnConfig<ReactNode>

interface SelectionHeaderTable {
  getIsAllRowsSelected: () => boolean
  getIsSomeRowsSelected: () => boolean
  getToggleAllRowsSelectedHandler: () => (event: unknown) => void
}

interface SelectionRow {
  id: string
  index: number
  original: unknown
  getCanSelect: () => boolean
  getIsSelected: () => boolean
  getIsSomeSelected: () => boolean
  getToggleSelectedHandler: () => (event: unknown) => void
  toggleSelected: (selected?: boolean) => void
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
}: SelectionColumnOptions = {}) {
  return {
    id,
    size,
    enableSorting: false,
    enableColumnFilter: false,
    enableHiding: false,
    meta: align === undefined ? undefined : { align },
    header: ({ table }: { table: SelectionHeaderTable }) => {
      if (customHeader !== undefined) return customHeader
      if (hideSelectAll || type === 'radio') return null
      const headerProps = getHeaderCheckboxProps?.()
      return (
        <CheckboxRoot>
          <CheckboxControl
            aria-label={headerProps?.label ?? 'Select all rows'}
            title={headerProps?.title}
            disabled={headerProps?.disabled}
            checked={table.getIsAllRowsSelected()}
            indeterminate={table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()}
            onChange={table.getToggleAllRowsSelectedHandler() as never}
          />
          <CheckboxIndicator />
        </CheckboxRoot>
      )
    },
    cell: ({ row }: { row: SelectionRow }) => {
      const rowInfo: SelectionRowInfo = { id: row.id, index: row.index, original: row.original }
      const checked = row.getIsSelected()
      if (customCell) return customCell(rowInfo, checked)
      const extra = getCheckboxProps?.(rowInfo)
      const disabled = extra?.disabled ?? !row.getCanSelect()
      const label = extra?.label ?? `${ariaLabel} ${row.id}`
      return type === 'checkbox' ? (
        <CheckboxRoot>
          <CheckboxControl
            aria-label={label}
            title={extra?.title}
            disabled={disabled}
            checked={checked}
            indeterminate={row.getIsSomeSelected() && !checked}
            onChange={row.getToggleSelectedHandler() as never}
          />
          <CheckboxIndicator />
        </CheckboxRoot>
      ) : (
        <RadioGroup
          aria-label={ariaLabel}
          orientation="horizontal"
          value={checked ? row.id : ''}
          disabled={disabled}
          onChange={() => row.toggleSelected(true)}
        >
          <Radio value={row.id} aria-label={label} title={extra?.title} />
        </RadioGroup>
      )
    },
  } as unknown as ColumnDef<TFeatures, TData>
}
