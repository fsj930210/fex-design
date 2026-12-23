import type {
  Column,
  RowData,
  SvelteTable,
  TableFeatures,
} from '@tanstack/svelte-table'
import type { Component } from 'svelte'
import type { ColumnAutoSizeOptions } from '@fex-design/core/table/column-auto-size'
import TableColumnMoveItem from './table-column-move-item.svelte'
import TableColumnMenuPinSubMenu from './table-column-menu-pin-submenu.svelte'
import TableColumnMenuSimpleAction from './table-column-menu-simple-action.svelte'
import TableColumnMenuSortSubMenu from './table-column-menu-sort-submenu.svelte'
import TableColumnMenuVisibilitySubMenu from './table-column-menu-visibility-submenu.svelte'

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
  table: SvelteTable<TFeatures, TData>
  onAutosizeColumn?:
    | ((column: Column<TFeatures, TData>, table: SvelteTable<TFeatures, TData>) => void)
    | undefined
  onAutosizeAll?: ((table: SvelteTable<TFeatures, TData>) => void) | undefined
  autoSizeOptions?: ColumnAutoSizeOptions | undefined
}

/**
 * 一个菜单项 = 一条策略。render 是一个接上下文 props 的 Svelte 组件，
 * 自己决定渲染什么、禁用条件与点击行为。新增菜单项只需注册一条策略。
 */
export interface TableColumnMenuAction<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> {
  key: TableColumnMenuActionKey | (string & {})
  render: Component<TableColumnMenuActionContext<TFeatures, TData>>
  /** 传给 render 组件的静态附加 props（如 move 的 offset）。 */
  props?: Record<string, unknown> | undefined
}

/** 泛型实例在 exactOptionalPropertyTypes 下与 any 不兼容，注册表用 any 存储，对外仍是强类型。 */
export type AnyTableColumnMenuAction = TableColumnMenuAction<any, any>

export const defaultColumnMenuActions: Record<
  TableColumnMenuActionKey,
  AnyTableColumnMenuAction
> = {
  sort: { key: 'sort', render: TableColumnMenuSortSubMenu as AnyTableColumnMenuAction['render'] },
  pin: { key: 'pin', render: TableColumnMenuPinSubMenu as AnyTableColumnMenuAction['render'] },
  'move-left': {
    key: 'move-left',
    render: TableColumnMoveItem as AnyTableColumnMenuAction['render'],
    props: { offset: -1 },
  },
  'move-right': {
    key: 'move-right',
    render: TableColumnMoveItem as AnyTableColumnMenuAction['render'],
    props: { offset: 1 },
  },
  visibility: {
    key: 'visibility',
    render: TableColumnMenuVisibilitySubMenu as AnyTableColumnMenuAction['render'],
  },
  autosize: {
    key: 'autosize',
    render: TableColumnMenuSimpleAction as AnyTableColumnMenuAction['render'],
    props: { kind: 'autosize' },
  },
  'autosize-all': {
    key: 'autosize-all',
    render: TableColumnMenuSimpleAction as AnyTableColumnMenuAction['render'],
    props: { kind: 'autosize-all' },
  },
  'reset-size': {
    key: 'reset-size',
    render: TableColumnMenuSimpleAction as AnyTableColumnMenuAction['render'],
    props: { kind: 'reset-size' },
  },
  'reset-columns': {
    key: 'reset-columns',
    render: TableColumnMenuSimpleAction as AnyTableColumnMenuAction['render'],
    props: { kind: 'reset-columns' },
  },
}
