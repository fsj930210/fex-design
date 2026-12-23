import type { Column, ReactTable, RowData, TableFeatures } from '@tanstack/react-table'
import type { ContextMenuOptions } from '@fex-design/core/overlay/context-menu/types'
import { MoreIcon } from '@fex-design/react/icons/more'
import type { ReactNode } from 'react'
import { Button } from '../button'
import {
  ContextMenuContent,
  ContextMenuRoot,
  ContextMenuTrigger,
  type ContextMenuTriggerProps,
} from '../context-menu'
import { DropdownContent, DropdownPortal, DropdownRoot, DropdownTrigger } from '../dropdown'
import { PopoverPortal } from '../popover'
import {
  TableColumnMenuContent,
  type TableColumnMenuContentProps,
  type TableColumnMenuItem,
} from './table-column-menu-content'
import type { TableColumnMenuAction } from './table-column-menu-actions'

/** 自定义菜单项：一条自描述策略（key + render），与内置项同构。 */
export interface TableColumnContextMenuCustomItem<TFeatures extends TableFeatures, TData extends RowData>
  extends TableColumnMenuAction<TFeatures, TData> {}

/** 兼容旧名：内置 key 与自描述策略均可。 */
export type TableColumnContextMenuItem<TFeatures extends TableFeatures, TData extends RowData> =
  TableColumnMenuItem<TFeatures, TData>

/** 菜单项与自适应配置——右键版与点击版共用。 */
type MenuOptions<TFeatures extends TableFeatures, TData extends RowData> = Pick<
  TableColumnMenuContentProps<TFeatures, TData>,
  'items' | 'strategies' | 'onAutosizeColumn' | 'onAutosizeAll' | 'autoSizeOptions'
>

interface BaseProps<TFeatures extends TableFeatures, TData extends RowData> extends MenuOptions<TFeatures, TData> {
  column: Column<TFeatures, TData>
  table: ReactTable<TFeatures, TData, any>
  disabled?: boolean
}

export interface TableColumnContextMenuProps<TFeatures extends TableFeatures, TData extends RowData>
  extends BaseProps<TFeatures, TData> {
  /** 右键触发区内容。传 ReactNode 时渲染为 More 图标按钮；传函数时由调用方渲染触发元素。 */
  trigger?: ReactNode | ContextMenuTriggerProps['children']
}

export interface TableColumnMenuProps<TFeatures extends TableFeatures, TData extends RowData>
  extends BaseProps<TFeatures, TData> {
  /** 点击触发的按钮/图标内容；默认 More 图标按钮。 */
  children?: ReactNode | ((props: Record<string, unknown>) => ReactNode)
  /** 弹出位置、触发方式等透传给底层 Dropdown。默认点击触发。 */
  popoverProps?: React.ComponentProps<typeof DropdownRoot>['popoverProps']
}

function DefaultMoreButton(props: Record<string, unknown>, content?: ReactNode) {
  return (
    <Button {...(props as any)} type="button" variant="text" className="size-7 p-0" aria-label="Column actions">
      {content ?? <MoreIcon className="size-4" aria-hidden="true" />}
    </Button>
  )
}

/** 右键触发的列菜单（快捷封装）：整块 th 或自定义触发区右键打开。 */
export function TableColumnContextMenu<TFeatures extends TableFeatures, TData extends RowData>({
  column, table, disabled = false, trigger, ...menu
}: TableColumnContextMenuProps<TFeatures, TData>) {
  if (disabled) return null
  return (
    <ContextMenuRoot
      popoverProps={{
        onOpenAutoFocus: (event) => {
          if (event.reason === 'trigger-context-menu' && event.originalEvent instanceof MouseEvent) {
            event.preventDefault()
          }
        },
      }}
    >
      {typeof trigger === 'function' ? (
        <ContextMenuTrigger payload={{ column, table }}>{trigger}</ContextMenuTrigger>
      ) : (
        <ContextMenuTrigger payload={{ column, table }}>
          {(props) => DefaultMoreButton(props, trigger)}
        </ContextMenuTrigger>
      )}
      <PopoverPortal>
        <ContextMenuContent>
          <TableColumnMenuContent column={column} table={table} {...menu} />
        </ContextMenuContent>
      </PopoverPortal>
    </ContextMenuRoot>
  )
}

/**
 * 通用列菜单：任意按钮/图标点击触发，内容与右键版完全共用同一份策略注册表。
 * 用于表头里的 More 按钮、下拉箭头、自定义图标等场景。
 */
export function TableColumnMenu<TFeatures extends TableFeatures, TData extends RowData>({
  column, table, disabled = false, children, popoverProps, ...menu
}: TableColumnMenuProps<TFeatures, TData>) {
  if (disabled) return null
  return (
    <DropdownRoot disabled={disabled} popoverProps={popoverProps}>
      <DropdownTrigger>
        {(props: Record<string, unknown>) => typeof children === 'function'
          ? children(props)
          : DefaultMoreButton(props, children)}
      </DropdownTrigger>
      <DropdownPortal>
        <DropdownContent>
          <TableColumnMenuContent column={column} table={table} {...menu} />
        </DropdownContent>
      </DropdownPortal>
    </DropdownRoot>
  )
}
