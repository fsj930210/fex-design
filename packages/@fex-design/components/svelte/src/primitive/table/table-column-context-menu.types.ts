import type { Column, RowData, SvelteTable, TableFeatures } from '@tanstack/svelte-table'
import type { Snippet } from 'svelte'
import type { DropdownRootOptions } from '@fex-design/core/dropdown/types'
import type { TableColumnMenuAction } from './table-column-menu-actions'
import type {
  TableColumnMenuContentProps,
  TableColumnMenuItem,
} from './table-column-menu-content.types'

/** 自定义菜单项：一条自描述策略（key + render），与内置项同构。 */
export interface TableColumnContextMenuCustomItem<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> extends TableColumnMenuAction<TFeatures, TData> {}

/** 兼容旧名：内置 key 与自描述策略均可。 */
export type TableColumnContextMenuItem<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> = TableColumnMenuItem<TFeatures, TData>

/** 菜单项与自适应配置——右键版与点击版共用。 */
type MenuOptions<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> = Pick<
  TableColumnMenuContentProps<TFeatures, TData>,
  'items' | 'strategies' | 'onAutosizeColumn' | 'onAutosizeAll' | 'autoSizeOptions'
>

interface BaseProps<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> extends MenuOptions<TFeatures, TData> {
  column: Column<TFeatures, TData>
  table: SvelteTable<TFeatures, TData>
  disabled?: boolean | undefined
}

export interface TableColumnContextMenuProps<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> extends BaseProps<TFeatures, TData> {
  /** 右键触发区内容：字符串或 snippet，默认 More 图标按钮。 */
  trigger?: string | Snippet | undefined
}

export interface TableColumnMenuProps<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> extends BaseProps<TFeatures, TData> {
  /** 点击触发的按钮/图标内容；默认 More 图标按钮。 */
  children?: string | Snippet | undefined
  /** 弹出位置、触发方式等透传给底层 Dropdown。默认点击触发。 */
  popoverProps?: DropdownRootOptions['popoverProps'] | undefined
}
