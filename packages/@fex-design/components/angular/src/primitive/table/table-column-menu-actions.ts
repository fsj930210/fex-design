import type { TemplateRef } from '@angular/core'
import type { Column, RowData, Table, TableFeatures } from '@tanstack/angular-table'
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
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> {
  column: Column<TFeatures, TData>
  table: Table<TFeatures, TData>
  onAutosizeColumn?:
    | ((column: Column<TFeatures, TData>, table: Table<TFeatures, TData>) => void)
    | undefined
  onAutosizeAll?: ((table: Table<TFeatures, TData>) => void) | undefined
  autoSizeOptions?: ColumnAutoSizeOptions | undefined
}

export interface TableColumnMenuActionTemplateContext<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> {
  $implicit: TableColumnMenuActionContext<TFeatures, TData>
  column: Column<TFeatures, TData>
  table: Table<TFeatures, TData>
  onAutosizeColumn?: TableColumnMenuActionContext<TFeatures, TData>['onAutosizeColumn']
  onAutosizeAll?: TableColumnMenuActionContext<TFeatures, TData>['onAutosizeAll']
  autoSizeOptions?: ColumnAutoSizeOptions | undefined
}

/**
 * 一个菜单项 = 一条策略。
 * 内置 key 由 `TableColumnMenuContent` 统一渲染（带可切换的禁用条件与点击行为）；
 * 自定义 key 通过 `template`（或 `render` 返回模板）提供菜单项内容，上下文为该列与表格。
 */
export interface TableColumnMenuAction<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> {
  key: TableColumnMenuActionKey | (string & {})
  template?: TemplateRef<TableColumnMenuActionTemplateContext<TFeatures, TData>>
  render?: (
    ctx: TableColumnMenuActionContext<TFeatures, TData>,
  ) => TemplateRef<unknown> | null | undefined
}

type AnyColumn = Column<any, any>
type AnyTable = Table<any, any>

/** 内置策略注册表：key → 策略。内容组件按 items 顺序查表渲染。 */
export const defaultColumnMenuActions: Record<TableColumnMenuActionKey, TableColumnMenuAction> = {
  sort: { key: 'sort' },
  pin: { key: 'pin' },
  'move-left': { key: 'move-left' },
  'move-right': { key: 'move-right' },
  visibility: { key: 'visibility' },
  autosize: { key: 'autosize' },
  'autosize-all': { key: 'autosize-all' },
  'reset-size': { key: 'reset-size' },
  'reset-columns': { key: 'reset-columns' },
}

export function getColumnOrder(table: AnyTable): string[] {
  const columns = table.getAllLeafColumns() as AnyColumn[]
  const configured = ((table as any).state?.columnOrder ?? []) as string[]
  return [
    ...configured,
    ...columns
      .map((column) => column.id)
      .filter((id: string) => !configured.includes(id)),
  ]
}

export function getPinnedZone(column: AnyColumn): 'start' | 'center' | 'end' {
  const pinned = (column as any).getIsPinned?.()
  return pinned === 'start' || pinned === 'end' ? pinned : 'center'
}

export function swapColumnOrder(order: readonly string[], first: number, second: number) {
  const next = [...order]
  const a = next[first]
  const b = next[second]
  if (a === undefined || b === undefined) return next
  next[first] = b
  next[second] = a
  return next
}

/** move-left / move-right 的禁用判定与提交动作，二者共用同一份计算。 */
export function getColumnMoveState(column: AnyColumn, table: AnyTable, offset: -1 | 1) {
  const order = getColumnOrder(table)
  const index = order.indexOf(column.id)
  const nextIndex = index + offset
  const nextId = order[nextIndex]
  const targetColumn = nextId ? table.getColumn(nextId) : undefined
  const samePinnedZone =
    targetColumn !== undefined && getPinnedZone(column) === getPinnedZone(targetColumn as AnyColumn)
  const nextOrder = targetColumn ? swapColumnOrder(order, index, nextIndex) : order
  const allowed = isFullColumnOrder(nextOrder, table.getAllLeafColumns() as AnyColumn[])
  return {
    disabled: !targetColumn || !samePinnedZone || !allowed,
    run: () => {
      if (index < 0 || nextIndex < 0 || nextIndex >= order.length) return
      if (!allowed) return
      ;(table as any).setColumnOrder?.(nextOrder)
    },
  }
}

export function getColumnSortState(column: AnyColumn) {
  const sorted = ((column as any).getIsSorted?.() ?? false) as false | 'asc' | 'desc'
  return { canSort: Boolean((column as any).getCanSort?.()), sorted, current: sorted || 'none' }
}

export function getColumnPinState(column: AnyColumn) {
  const pinned = ((column as any).getIsPinned?.() ?? false) as false | 'start' | 'end'
  return { canPin: Boolean((column as any).getCanPin?.()), pinned, current: pinned || 'none' }
}

export function columnVisibilityEntries(table: AnyTable) {
  return (table.getAllLeafColumns() as AnyColumn[]).map((entry) => ({
    column: entry,
    id: entry.id,
    visible: isColumnVisible(entry),
    canToggle: canToggleVisibility(entry),
  }))
}

export function toggleColumnEntry(entry: AnyColumn) {
  toggleColumnVisibility(entry)
}

export function canAutosizeColumn(column: AnyColumn) {
  return Boolean((column as any).getCanResize?.())
}

export function canAutosizeAll(table: AnyTable) {
  return (table.getAllLeafColumns() as AnyColumn[]).some((entry) => canAutosizeColumn(entry))
}

export function autosizeColumn(
  ctx: TableColumnMenuActionContext<any, any>,
  column: AnyColumn,
) {
  if (ctx.onAutosizeColumn) ctx.onAutosizeColumn(column, ctx.table)
  else autoSizeColumns(ctx.table as any, [column as any], ctx.autoSizeOptions)
}

export function autosizeAll(ctx: TableColumnMenuActionContext<any, any>) {
  if (ctx.onAutosizeAll) ctx.onAutosizeAll(ctx.table)
  else autoSizeAllColumns(ctx.table as any, ctx.autoSizeOptions)
}

export function resetColumnSize(column: AnyColumn) {
  ;(column as any).resetSize?.()
}

export function resetColumnOrder(table: AnyTable) {
  ;(table as any).resetColumnOrder?.()
}
