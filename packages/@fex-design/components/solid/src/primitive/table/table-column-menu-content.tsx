import type { Column, RowData, TableFeatures } from '@tanstack/table-core'
import type { SolidTable } from '@tanstack/solid-table'
import type { ColumnAutoSizeOptions } from '@fex-design/core/table/column-auto-size'
import { For, splitProps, type JSX } from 'solid-js'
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
  items?: readonly TableColumnMenuItem<TFeatures, TData>[] | undefined
  /** 自定义策略：key → 策略。与内置注册表合并，同 key 时覆盖内置（用于替换某个菜单项）。 */
  strategies?: Partial<Record<string, TableColumnMenuAction<TFeatures, TData>>> | undefined
}

/**
 * 通用菜单内容：只做「解析策略 → 渲染」，不含任何 if (item === ...) 分发。
 * 新增菜单项 = 注册一条策略，这里一行不动。
 * 放在 DropdownContent（点击触发）或 ContextMenuContent（右键）下都能工作——两者提供同一套 MenuContext。
 */
export function TableColumnMenuContent<TFeatures extends TableFeatures, TData extends RowData>(
  props: TableColumnMenuContentProps<TFeatures, TData>,
): JSX.Element {
  const [local] = splitProps(props, [
    'column',
    'table',
    'items',
    'strategies',
    'onAutosizeColumn',
    'onAutosizeAll',
    'autoSizeOptions',
  ])
  const context = (): TableColumnMenuActionContext<TFeatures, TData> => ({
    column: local.column as Column<TFeatures, TData>,
    table: local.table as SolidTable<TFeatures, TData>,
    onAutosizeColumn: local.onAutosizeColumn,
    onAutosizeAll: local.onAutosizeAll,
    autoSizeOptions: local.autoSizeOptions as ColumnAutoSizeOptions | undefined,
  })
  const resolvedItems = () =>
    local.items ?? (Object.keys(defaultColumnMenuActions) as TableColumnMenuActionKey[])
  return (
    <For
      each={resolvedItems()
        .map((item) => {
          const action: TableColumnMenuAction<TFeatures, TData> | undefined =
            typeof item === 'string'
              ? (local.strategies?.[item] ??
                (defaultColumnMenuActions[item as TableColumnMenuActionKey] as
                  | TableColumnMenuAction<TFeatures, TData>
                  | undefined))
              : item
          return action
        })
        .filter((action): action is TableColumnMenuAction<TFeatures, TData> => action !== undefined)}
    >
      {(action) => <>{action.render(context())}</>}
    </For>
  )
}
