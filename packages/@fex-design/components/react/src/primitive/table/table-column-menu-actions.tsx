import type { Column, ReactTable, RowData, TableFeatures } from '@tanstack/react-table'
import type { ReactNode } from 'react'
import {
  autoSizeAllColumns,
  autoSizeColumns,
  type ColumnAutoSizeOptions,
} from '@fex-design/core/table/column-auto-size'
import {
  canToggleVisibility,
  isColumnVisible,
  toggleColumnVisibility,
} from '@fex-design/core/table/column-visibility-model'
import { menuItemLabelClassName } from '@fex-design/components-styles/menu'
import { ArrowDownIcon } from '@fex-design/react/icons/arrow-down'
import { ArrowUpIcon } from '@fex-design/react/icons/arrow-up'
import { CheckIcon } from '@fex-design/react/icons/check'
import { ChevronsUpDownIcon } from '@fex-design/react/icons/chevrons-up-down'
import { PinIcon } from '@fex-design/react/icons/pin'
import { CheckboxControl, CheckboxIndicator, CheckboxRoot } from '../checkbox'
import { MenuItem, SubMenu, SubMenuContent, SubMenuTrigger } from '../menu'

/** 移动列菜单只校验「新顺序仍包含全部叶列」，不涉及任何跨区/分组限制策略。 */
function isFullColumnOrder(order: readonly string[], columns: readonly { id: string }[]) {
  return order.length === columns.length && columns.every((column) => order.includes(column.id))
}

/** 内置菜单项标识。自定义策略可用任意 string key。 */
export type TableColumnMenuActionKey =
  | 'sort' | 'pin' | 'move-left' | 'move-right' | 'visibility'
  | 'autosize' | 'autosize-all' | 'reset-size' | 'reset-columns'

/** 策略渲染的上下文：column / table 必给，自适应钩子可选。 */
export interface TableColumnMenuActionContext<TFeatures extends TableFeatures, TData extends RowData> {
  column: Column<TFeatures, TData>
  table: ReactTable<TFeatures, TData, any>
  onAutosizeColumn?: ((column: Column<TFeatures, TData>, table: ReactTable<TFeatures, TData, any>) => void) | undefined
  onAutosizeAll?: ((table: ReactTable<TFeatures, TData, any>) => void) | undefined
  autoSizeOptions?: ColumnAutoSizeOptions | undefined
}

/**
 * 一个菜单项 = 一条策略。render 自己决定渲染什么、禁用条件与点击行为。
 * 新增菜单项只需注册一条策略，内容组件的分发逻辑一行不动。
 */
export interface TableColumnMenuAction<TFeatures extends TableFeatures, TData extends RowData> {
  key: TableColumnMenuActionKey | (string & {})
  render: (ctx: TableColumnMenuActionContext<TFeatures, TData>) => ReactNode
}

/** 泛型实例在 exactOptionalPropertyTypes 下与 any 不兼容，helper 内部用 any 绕开，对外仍是强类型。 */
type AnyColumn = Column<any, any>
type AnyTable = ReactTable<any, any, any>

const sortOptions = [
  { value: 'none', label: 'No sort', Icon: ChevronsUpDownIcon },
  { value: 'asc', label: 'Ascending', Icon: ArrowUpIcon },
  { value: 'desc', label: 'Descending', Icon: ArrowDownIcon },
] as const

function SortSubMenu({ column }: { column: AnyColumn }) {
  const sorted: false | 'asc' | 'desc' = (column as any).getIsSorted?.() ?? false
  const current = sorted || 'none'
  const TriggerIcon = sortOptions.find((option) => option.value === current)?.Icon ?? ChevronsUpDownIcon
  return (
    <SubMenu value="sort">
      <SubMenuTrigger disabled={!(column as any).getCanSort?.()}>
        <TriggerIcon className="size-4 shrink-0" aria-hidden="true" />
        <span className={menuItemLabelClassName}>Sort</span>
      </SubMenuTrigger>
      <SubMenuContent>
        {sortOptions.map(({ value, label, Icon }) => (
          <MenuItem
            key={value}
            value={`sort-${value}`}
            disabled={!(column as any).getCanSort?.() || value === current}
            onClick={() => value === 'none' ? (column as any).clearSorting?.() : (column as any).toggleSorting?.(value === 'desc')}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span className={menuItemLabelClassName}>{label}</span>
            {value === current ? <CheckIcon className="size-4 shrink-0" aria-hidden="true" /> : null}
          </MenuItem>
        ))}
      </SubMenuContent>
    </SubMenu>
  )
}

const pinOptions = [
  { value: 'none', label: 'No Pin' },
  { value: 'start', label: 'Pin Left' },
  { value: 'end', label: 'Pin Right' },
] as const

function PinSubMenu({ column }: { column: AnyColumn }) {
  const pinned: false | 'start' | 'end' = (column as any).getIsPinned?.() ?? false
  const current = pinned || 'none'
  return (
    <SubMenu value="pin">
      <SubMenuTrigger disabled={!(column as any).getCanPin?.()}>
        <PinIcon className="size-4 shrink-0" aria-hidden="true" />
        <span className={menuItemLabelClassName}>Pin column</span>
      </SubMenuTrigger>
      <SubMenuContent>
        {pinOptions.map(({ value, label }) => (
          <MenuItem
            key={value}
            value={`pin-${value}`}
            disabled={!(column as any).getCanPin?.() || value === current}
            onClick={() => (column as any).pin?.(value === 'none' ? false : value)}
          >
            <span className={menuItemLabelClassName}>{label}</span>
            {value === current ? <CheckIcon className="size-4 shrink-0" aria-hidden="true" /> : null}
          </MenuItem>
        ))}
      </SubMenuContent>
    </SubMenu>
  )
}

function getColumnOrder(table: AnyTable) {
  const columns = table.getAllLeafColumns()
  const configured = ((table as any).state?.columnOrder ?? []) as string[]
  return [...configured, ...columns.map((column: AnyColumn) => column.id).filter((id: string) => !configured.includes(id))]
}

function getPinnedZone(column: AnyColumn) {
  const pinned = (column as any).getIsPinned?.()
  return pinned === 'start' || pinned === 'end' ? pinned : 'center'
}

function swapColumnOrder(order: readonly string[], first: number, second: number) {
  const next = [...order]
  const a = next[first]
  const b = next[second]
  if (a === undefined || b === undefined) return next
  next[first] = b
  next[second] = a
  return next
}

/** move-left / move-right 共用一份工厂，只有 offset 不同。 */
function moveAction(offset: -1 | 1): TableColumnMenuAction<any, any> {
  const key = offset === -1 ? 'move-left' : 'move-right'
  return {
    key,
    render: ({ column, table }) => {
      const order = getColumnOrder(table)
      const index = order.indexOf(column.id)
      const nextIndex = index + offset
      const targetColumn = order[nextIndex] ? table.getColumn(order[nextIndex]) : undefined
      const samePinnedZone = targetColumn && getPinnedZone(column) === getPinnedZone(targetColumn)
      const nextOrder = targetColumn ? swapColumnOrder(order, index, nextIndex) : order
      return (
        <MenuItem
          value={key}
          disabled={!targetColumn || !samePinnedZone || !isFullColumnOrder(nextOrder, table.getAllLeafColumns())}
          onClick={() => {
            if (index < 0 || nextIndex < 0 || nextIndex >= order.length) return
            if (!isFullColumnOrder(nextOrder, table.getAllLeafColumns())) return
            ;(table as any).setColumnOrder?.(nextOrder)
          }}
        >
          {offset === -1 ? 'Move left' : 'Move right'}
        </MenuItem>
      )
    },
  }
}

/** 内置策略注册表：key → 策略。内容组件按 items 顺序查表渲染。 */
export const defaultColumnMenuActions: Record<TableColumnMenuActionKey, TableColumnMenuAction<any, any>> = {
  sort: { key: 'sort', render: ({ column }) => <SortSubMenu column={column} /> },
  pin: { key: 'pin', render: ({ column }) => <PinSubMenu column={column} /> },
  'move-left': moveAction(-1),
  'move-right': moveAction(1),
  visibility: {
    key: 'visibility',
    render: ({ table }) => (
      <SubMenu value="visibility">
        <SubMenuTrigger>Choose columns</SubMenuTrigger>
        <SubMenuContent>
          {table.getAllLeafColumns().map((entry) => (
            <MenuItem
              key={entry.id}
              value={`visibility-${entry.id}`}
              disabled={!canToggleVisibility(entry)}
              onClick={() => toggleColumnVisibility(entry)}
            >
              <CheckboxSlot checked={isColumnVisible(entry)} />
              <span className="truncate">{entry.id}</span>
            </MenuItem>
          ))}
        </SubMenuContent>
      </SubMenu>
    ),
  },
  autosize: {
    key: 'autosize',
    render: ({ column, table, onAutosizeColumn, autoSizeOptions }) => (
      <MenuItem
        value="autosize"
        disabled={!(column as any).getCanResize?.()}
        onClick={() => onAutosizeColumn
          ? onAutosizeColumn(column, table)
          : autoSizeColumns(table as any, [column as any], autoSizeOptions)}
      >
        Autosize this column
      </MenuItem>
    ),
  },
  'autosize-all': {
    key: 'autosize-all',
    render: ({ table, onAutosizeAll, autoSizeOptions }) => (
      <MenuItem
        value="autosize-all"
        disabled={!table.getAllLeafColumns().some((entry) => (entry as any).getCanResize?.())}
        onClick={() => onAutosizeAll ? onAutosizeAll(table) : autoSizeAllColumns(table as any, autoSizeOptions)}
      >
        Autosize all columns
      </MenuItem>
    ),
  },
  'reset-size': {
    key: 'reset-size',
    render: ({ column }) => (
      <MenuItem
        value="reset-size"
        disabled={!(column as any).getCanResize?.()}
        onClick={() => (column as any).resetSize?.()}
      >
        Reset size
      </MenuItem>
    ),
  },
  'reset-columns': {
    key: 'reset-columns',
    render: ({ table }) => (
      <MenuItem value="reset-columns" onClick={() => (table as any).resetColumnOrder?.()}>
        Reset columns
      </MenuItem>
    ),
  },
}

/** 显隐子菜单里的勾选框：保留原有的不可交互 checkbox 结构。 */
function CheckboxSlot({ checked }: { checked: boolean }) {
  return (
    <CheckboxRoot className="pointer-events-none">
      <CheckboxControl checked={checked} tabIndex={-1} aria-hidden="true" readOnly />
      <CheckboxIndicator />
    </CheckboxRoot>
  )
}
