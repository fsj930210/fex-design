import { cn } from '@fex-design/utils'
import type { Column, TableFeatures } from '@tanstack/react-table'
import { ArrowDownIcon } from '@fex-design/react/icons/arrow-down'
import { ArrowUpIcon } from '@fex-design/react/icons/arrow-up'
import { ChevronsUpDownIcon } from '@fex-design/react/icons/chevrons-up-down'
import { Button } from '../button'
import { DefaultFilterIcon } from './table-column-filter-panel'
import { isColumnFilterActive } from './helpers/table-filter-state'
import type { CSSProperties, MouseEvent, ReactNode } from 'react'

type ColumnLike<TFeatures extends TableFeatures> = Column<TFeatures, any>
type ColumnApi = ColumnLike<any> & Record<string, any>

export type TableSortDirection = 'asc' | 'desc'

/** 传给 `icon` 渲染函数的当前排序状态。 */
export type TableSortState = { sorted: 'none' | TableSortDirection }

export interface TableColumnSortButtonProps<TFeatures extends TableFeatures> {
  column: ColumnLike<TFeatures>
  className?: string
  style?: CSSProperties
  /**
   * 图标出口，二选一：
   * - 传对象：按 none / asc / desc 三态各给一个节点，缺省态回落内置箭头；
   * - 传函数：拿 `TableSortState` 自行渲染（例如同一个 icon 靠高亮表达状态）。
   * 不传时用内置箭头。
   */
  icon?:
    | { none?: ReactNode; asc?: ReactNode; desc?: ReactNode }
    | ((state: TableSortState) => ReactNode)
}

export function TableColumnSortButton<TFeatures extends TableFeatures>({
  column,
  className,
  style,
  icon,
}: TableColumnSortButtonProps<TFeatures>) {
  const api = column as unknown as ColumnApi
  if (!api.getCanSort()) return null
  const sorted = api.getIsSorted() as false | TableSortDirection
  const state: TableSortState = { sorted: sorted || 'none' }
  const label =
    sorted === 'asc' ? 'Sorted ascending' : sorted === 'desc' ? 'Sorted descending' : 'Sort column'
  const Icon =
    sorted === 'asc' ? ArrowUpIcon : sorted === 'desc' ? ArrowDownIcon : ChevronsUpDownIcon
  const node =
    typeof icon === 'function'
      ? icon(state)
      : (icon?.[state.sorted] ?? <Icon className="size-4" aria-hidden="true" />)
  return (
    // No `aria-pressed`: sorting is tri-state, not a toggle. State is carried by the icon
    // and by `aria-label` ("Sorted ascending" / "Sorted descending").
    <Button
      type="button"
      aria-label={label}
      variant="text"
      className={cn(
        'inline-grid size-7 place-items-center rounded hover:bg-muted-background',
        className,
      )}
      style={style}
      onClick={(event: MouseEvent<HTMLButtonElement>) => api.getToggleSortingHandler()?.(event)}
    >
      {node}
    </Button>
  )
}

export interface TableColumnFilterTriggerProps<TFeatures extends TableFeatures> {
  column: ColumnLike<TFeatures>
  className?: string
  style?: CSSProperties
  icon?: ReactNode
  onOpen?: (column: ColumnLike<TFeatures>) => void
}

export function TableColumnFilterTrigger<TFeatures extends TableFeatures>({
  column,
  className,
  style,
  icon,
  onOpen,
}: TableColumnFilterTriggerProps<TFeatures>) {
  const api = column as unknown as ColumnApi
  if (!api.getCanFilter()) return null
  // Empty string / empty array are "no filter" states the form controls emit when cleared, so they
  // must not light the icon up (`isColumnFilterActive` owns that judgement for the panel too).
  const active = isColumnFilterActive(api.getFilterValue())
  return (
    <Button
      type="button"
      aria-label={active ? 'Filter column (active)' : 'Filter column'}
      data-active={active || undefined}
      variant="text"
      className={cn(
        'inline-grid size-7 place-items-center rounded hover:bg-muted-background data-[active=true]:text-primary',
        className,
      )}
      style={style}
      onClick={() => onOpen?.(column)}
    >
      {icon ?? (api.columnDef as any).meta?.filterIcon ?? <DefaultFilterIcon active={active} />}
    </Button>
  )
}

