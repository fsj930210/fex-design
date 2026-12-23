import type { ColumnAutoSizeOptions } from '@fex-design/core/table/column-auto-size'
import type { DropdownRootOptions } from '@fex-design/core/dropdown/types'
import type { Column, RowData, Table, TableFeatures } from '@tanstack/vue-table'
import type { VNodeChild } from 'vue'
import type {
  TableColumnMenuAction,
  TableColumnMenuActionContext,
} from './table-column-menu-actions'
import type { TableColumnMenuItem } from './table-column-menu-content.types'

/** 自定义菜单项：一条自描述策略（key + render），与内置项同构。 */
export interface TableColumnContextMenuCustomItem<
  TFeatures extends TableFeatures,
  TData extends RowData,
> extends TableColumnMenuAction<TFeatures, TData> {}

/** 兼容旧名：内置 key 与自描述策略均可。 */
export type TableColumnContextMenuItem<
  TFeatures extends TableFeatures,
  TData extends RowData,
> = TableColumnMenuItem<TFeatures, TData>

/** 菜单项与自适应配置——右键版与点击版共用。 */
type TableColumnMenuOptions<TFeatures extends TableFeatures, TData extends RowData> = Pick<
  TableColumnMenuActionContext<TFeatures, TData>,
  'onAutosizeColumn' | 'onAutosizeAll' | 'autoSizeOptions'
> & {
  items?: readonly TableColumnMenuItem<TFeatures, TData>[] | undefined
  /** 自定义策略：key → 策略。与内置注册表合并，同 key 时覆盖内置（用于替换某个菜单项）。 */
  strategies?:
    | Partial<Record<string, TableColumnMenuAction<TFeatures, TData>>>
    | undefined
}

interface BaseProps<TFeatures extends TableFeatures, TData extends RowData>
  extends TableColumnMenuOptions<TFeatures, TData> {
  column: Column<TFeatures, TData>
  table: Table<TFeatures, TData>
  disabled?: boolean | undefined
}

export interface TableColumnContextMenuProps<
  TFeatures extends TableFeatures,
  TData extends RowData,
> extends BaseProps<TFeatures, TData> {
  /**
   * 右键触发区。传节点时包进默认 More 图标按钮；传函数时由调用方用收到的 props 渲染触发元素
   * （与 Vue `#trigger="{ props, ref }"` 作用域插槽等价，插槽优先）。
   */
  trigger?: VNodeChild | ((props: Record<string, unknown>) => VNodeChild)
}

export interface TableColumnMenuProps<
  TFeatures extends TableFeatures,
  TData extends RowData,
> extends BaseProps<TFeatures, TData> {
  /**
   * 点击触发的按钮/图标内容（等价 React `children`）。传函数时由调用方渲染完整触发元素；
   * 不传时默认 More 图标按钮。也可用默认插槽提供按钮内容、`#trigger` 插槽提供完整触发元素。
   */
  trigger?: VNodeChild | ((props: Record<string, unknown>) => VNodeChild)
  /** 弹出位置、触发方式等透传给底层 Dropdown。默认点击触发。 */
  popoverProps?: DropdownRootOptions['popoverProps']
}

export type { ColumnAutoSizeOptions }
