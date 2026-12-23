import type { RowData, TableFeatures } from '@tanstack/vue-table'
import type {
  TableColumnMenuAction,
  TableColumnMenuActionContext,
} from './table-column-menu-actions'

/**
 * items 里允许的类型：任意 string key（内置 key 直接查内置注册表，自定义 key 查 strategies）
 * 或直接内联一条自描述策略。
 */
export type TableColumnMenuItem<TFeatures extends TableFeatures, TData extends RowData> =
  | (string & {})
  | TableColumnMenuAction<TFeatures, TData>

export interface TableColumnMenuContentProps<
  TFeatures extends TableFeatures,
  TData extends RowData,
> extends TableColumnMenuActionContext<TFeatures, TData> {
  items?: readonly TableColumnMenuItem<TFeatures, TData>[]
  /** 自定义策略：key → 策略。与内置注册表合并，同 key 时覆盖内置（用于替换某个菜单项）。 */
  strategies?: Partial<Record<string, TableColumnMenuAction<TFeatures, TData>>>
}
