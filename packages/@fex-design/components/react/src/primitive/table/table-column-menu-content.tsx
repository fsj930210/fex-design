import type { RowData, TableFeatures } from '@tanstack/react-table'
import { Fragment, type ReactNode } from 'react'
import type { ColumnAutoSizeOptions } from '@fex-design/core/table/column-auto-size'
import type { Column, ReactTable } from '@tanstack/react-table'
import {
  defaultColumnMenuActions,
  type TableColumnMenuAction,
  type TableColumnMenuActionContext,
  type TableColumnMenuActionKey,
} from './table-column-menu-actions'

/**
 * items 里允许的类型：任意 string key（内置 key 直接查内置注册表，自定义 key 查 strategies）
 * 或直接内联一条自描述策略。
 */
export type TableColumnMenuItem<TFeatures extends TableFeatures, TData extends RowData> =
  | (string & {})
  | TableColumnMenuAction<TFeatures, TData>

export interface TableColumnMenuContentProps<TFeatures extends TableFeatures, TData extends RowData>
  extends TableColumnMenuActionContext<TFeatures, TData> {
  items?: readonly TableColumnMenuItem<TFeatures, TData>[]
  /** 自定义策略：key → 策略。与内置注册表合并，同 key 时覆盖内置（用于替换某个菜单项）。 */
  strategies?: Partial<Record<string, TableColumnMenuAction<TFeatures, TData>>>
}

/**
 * 通用菜单内容：只做「解析策略 → 渲染」，不含任何 if (item === ...) 分发。
 * 新增菜单项 = 注册一条策略，这里一行不动。
 * 放在 DropdownContent（点击触发）或 ContextMenuContent（右键）下都能工作——两者提供同一套 MenuContext。
 */
export function TableColumnMenuContent<TFeatures extends TableFeatures, TData extends RowData>({
  column,
  table,
  items = Object.keys(defaultColumnMenuActions) as TableColumnMenuActionKey[],
  strategies,
  onAutosizeColumn,
  onAutosizeAll,
  autoSizeOptions,
}: TableColumnMenuContentProps<TFeatures, TData>): ReactNode {
  const ctx: TableColumnMenuActionContext<TFeatures, TData> = {
    column, table, onAutosizeColumn, onAutosizeAll, autoSizeOptions,
  }
  return (
    <>
      {items.map((item) => {
        const action: TableColumnMenuAction<TFeatures, TData> | undefined = typeof item === 'string'
          ? strategies?.[item]
            ?? (defaultColumnMenuActions[item as TableColumnMenuActionKey] as TableColumnMenuAction<TFeatures, TData> | undefined)
          : item
        if (!action) return null
        return <Fragment key={action.key}>{action.render(ctx)}</Fragment>
      })}
    </>
  )
}
