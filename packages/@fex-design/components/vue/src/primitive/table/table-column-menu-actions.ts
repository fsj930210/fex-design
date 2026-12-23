import type { Column, RowData, Table, TableFeatures } from '@tanstack/vue-table'
import type { ColumnAutoSizeOptions } from '@fex-design/core/table/column-auto-size'
import { h, type VNodeChild } from 'vue'
import { MenuItem } from '../menu'
import { autoSizeAllColumns, autoSizeColumns } from '@fex-design/core/table/column-auto-size'
import { getTableAtomValue } from './helpers/table-atoms'
import ColumnMenuPinSubMenu from './column-menu-pin-submenu.vue'
import ColumnMenuSortSubMenu from './column-menu-sort-submenu.vue'
import ColumnMenuVisibilitySubMenu from './column-menu-visibility-submenu.vue'

/** 移动列菜单只校验「新顺序仍包含全部叶列」，不涉及任何跨区/分组限制策略。 */
function isFullColumnOrder(order: readonly string[], columns: readonly { id: string }[]) {
  return order.length === columns.length && columns.every((column) => order.includes(column.id))
}

/** 内置菜单项标识。自定义策略可用任意 string key。 */
export type TableColumnMenuActionKey =
  | 'sort'
  | 'pin'
  | 'move-left'
  | 'move-right'
  | 'visibility'
  | 'autosize'
  | 'autosize-all'
  | 'reset-size'
  | 'reset-columns'

/** 策略渲染的上下文：column / table 必给，自适应钩子可选。 */
export interface TableColumnMenuActionContext<
  TFeatures extends TableFeatures,
  TData extends RowData,
> {
  column: Column<TFeatures, TData>
  table: Table<TFeatures, TData>
  onAutosizeColumn?:
    | ((column: Column<TFeatures, TData>, table: Table<TFeatures, TData>) => void)
    | undefined
  onAutosizeAll?: ((table: Table<TFeatures, TData>) => void) | undefined
  autoSizeOptions?: ColumnAutoSizeOptions | undefined
}

/**
 * 一个菜单项 = 一条策略。render 自己决定渲染什么、禁用条件与点击行为。
 * 新增菜单项只需注册一条策略，内容组件的分发逻辑一行不动。
 */
export interface TableColumnMenuAction<TFeatures extends TableFeatures, TData extends RowData> {
  key: TableColumnMenuActionKey | (string & {})
  render: (ctx: TableColumnMenuActionContext<TFeatures, TData>) => VNodeChild
}

type AnyColumn = Column<any, any>
type AnyTable = Table<any, any>

function getColumnOrder(table: AnyTable) {
  const columns = table.getAllLeafColumns()
  const configured = getTableAtomValue<string[]>(table, 'columnOrder') ?? []
  return [
    ...configured,
    ...columns
      .map((column: AnyColumn) => column.id)
      .filter((id: string) => !configured.includes(id)),
  ]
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
      return h(
        MenuItem,
        {
          value: key,
          disabled:
            !targetColumn ||
            !samePinnedZone ||
            !isFullColumnOrder(nextOrder, table.getAllLeafColumns()),
          onClick: () => {
            if (index < 0 || nextIndex < 0 || nextIndex >= order.length) return
            if (!isFullColumnOrder(nextOrder, table.getAllLeafColumns())) return
            ;(table as any).setColumnOrder?.(nextOrder)
          },
        },
        { default: () => (offset === -1 ? 'Move left' : 'Move right') },
      )
    },
  }
}

function renderAutosizeItem(ctx: TableColumnMenuActionContext<any, any>): VNodeChild {
  const { column, table, onAutosizeColumn, autoSizeOptions } = ctx
  return h(
    MenuItem,
    {
      value: 'autosize',
      disabled: !(column as any).getCanResize?.(),
      onClick: () =>
        onAutosizeColumn
          ? onAutosizeColumn(column, table)
          : autoSizeColumns(table as any, [column as any], autoSizeOptions),
    },
    { default: () => 'Autosize this column' },
  )
}

function renderAutosizeAllItem(ctx: TableColumnMenuActionContext<any, any>): VNodeChild {
  const { table, onAutosizeAll, autoSizeOptions } = ctx
  return h(
    MenuItem,
    {
      value: 'autosize-all',
      disabled: !table.getAllLeafColumns().some((entry) => (entry as any).getCanResize?.()),
      onClick: () =>
        onAutosizeAll ? onAutosizeAll(table) : autoSizeAllColumns(table as any, autoSizeOptions),
    },
    { default: () => 'Autosize all columns' },
  )
}

/** 内置策略注册表：key → 策略。内容组件按 items 顺序查表渲染。 */
export const defaultColumnMenuActions: Record<
  TableColumnMenuActionKey,
  TableColumnMenuAction<any, any>
> = {
  sort: {
    key: 'sort',
    render: ({ column }) => h(ColumnMenuSortSubMenu, { column: column as any }),
  },
  pin: {
    key: 'pin',
    render: ({ column }) => h(ColumnMenuPinSubMenu, { column: column as any }),
  },
  'move-left': moveAction(-1),
  'move-right': moveAction(1),
  visibility: {
    key: 'visibility',
    render: ({ table }) => h(ColumnMenuVisibilitySubMenu, { table: table as any }),
  },
  autosize: {
    key: 'autosize',
    render: (ctx) => renderAutosizeItem(ctx),
  },
  'autosize-all': {
    key: 'autosize-all',
    render: (ctx) => renderAutosizeAllItem(ctx),
  },
  'reset-size': {
    key: 'reset-size',
    render: ({ column }) =>
      h(
        MenuItem,
        {
          value: 'reset-size',
          disabled: !(column as any).getCanResize?.(),
          onClick: () => (column as any).resetSize?.(),
        },
        { default: () => 'Reset size' },
      ),
  },
  'reset-columns': {
    key: 'reset-columns',
    render: ({ table }) =>
      h(
        MenuItem,
        { value: 'reset-columns', onClick: () => (table as any).resetColumnOrder?.() },
        { default: () => 'Reset columns' },
      ),
  },
}
