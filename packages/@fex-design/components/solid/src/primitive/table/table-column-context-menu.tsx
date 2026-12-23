import type { Column, RowData, TableFeatures } from '@tanstack/table-core'
import type { SolidTable } from '@tanstack/solid-table'
import { MoreIcon } from '@fex-design/solid/icons/more'
import { Show, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { ContextMenuContent, ContextMenuRoot, ContextMenuTrigger } from '../context-menu'
import { DropdownContent, DropdownPortal, DropdownRoot, DropdownTrigger, type DropdownRootProps } from '../dropdown'
import { PopoverPortal } from '../popover'
import {
  TableColumnMenuContent,
  type TableColumnMenuContentProps,
  type TableColumnMenuItem,
} from './table-column-menu-content'
import type { TableColumnMenuAction } from './table-column-menu-actions'

/** 自定义菜单项：一条自描述策略（key + render），与内置项同构。 */
export interface TableColumnContextMenuCustomItem<
  TFeatures extends TableFeatures,
  TData extends RowData,
> extends TableColumnMenuAction<TFeatures, TData> {}

/** 兼容旧名：内置 key 与自描述策略均可。 */
export type TableColumnContextMenuItem<TFeatures extends TableFeatures, TData extends RowData> =
  TableColumnMenuItem<TFeatures, TData>

/** 菜单项与自适应配置——右键版与点击版共用。 */
type MenuOptions<TFeatures extends TableFeatures, TData extends RowData> = Pick<
  TableColumnMenuContentProps<TFeatures, TData>,
  'items' | 'strategies' | 'onAutosizeColumn' | 'onAutosizeAll' | 'autoSizeOptions'
>

interface BaseProps<TFeatures extends TableFeatures, TData extends RowData>
  extends MenuOptions<TFeatures, TData> {
  column: Column<TFeatures, TData>
  table: SolidTable<TFeatures, TData>
  disabled?: boolean
}

type TriggerSlotProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  ref?: (element: HTMLButtonElement) => void
}

export interface TableColumnContextMenuProps<
  TFeatures extends TableFeatures,
  TData extends RowData,
> extends BaseProps<TFeatures, TData> {
  /** 右键触发区内容。传节点时渲染为 More 图标按钮；传函数时由调用方渲染触发元素。 */
  trigger?: JSX.Element | ((props: Record<string, unknown>) => JSX.Element)
}

export interface TableColumnMenuProps<TFeatures extends TableFeatures, TData extends RowData>
  extends BaseProps<TFeatures, TData> {
  /** 点击触发的按钮/图标内容；默认 More 图标按钮。 */
  children?: JSX.Element | ((props: Record<string, unknown>) => JSX.Element)
  /** 弹出位置、触发方式等透传给底层 Dropdown。默认点击触发。 */
  popoverProps?: DropdownRootProps['popoverProps']
}

function DefaultMoreButton(props: Record<string, unknown>, content?: JSX.Element) {
  return (
    // 断言原因：ContextMenuTrigger 的 render 回调把触发 props 声明为 Record<string, unknown>，
    // 运行时它就是 PopoverTrigger 的 button 属性集合；Button 需要具体属性类型做校验。
    <Button
      {...(props as TriggerSlotProps)}
      type="button"
      variant="text"
      class="size-7 p-0"
      aria-label="Column actions"
    >
      {content ?? <MoreIcon class="size-4" aria-hidden="true" />}
    </Button>
  )
}

/** 右键触发的列菜单（快捷封装）：整块 th 或自定义触发区右键打开。 */
export function TableColumnContextMenu<
  TFeatures extends TableFeatures,
  TData extends RowData,
>(props: TableColumnContextMenuProps<TFeatures, TData>) {
  const [local, menu] = splitProps(props, ['column', 'table', 'disabled', 'trigger'])
  return (
    <Show when={!local.disabled}>
      <ContextMenuRoot
        popoverProps={{
          onOpenAutoFocus: (event) => {
            if (event.reason === 'trigger-context-menu' && event.originalEvent instanceof MouseEvent) {
              event.preventDefault()
            }
          },
        }}
      >
        <ContextMenuTrigger payload={{ column: local.column, table: local.table }}>
          {(args) => {
            const triggerProps = { ...args.props, ref: args.ref }
            return typeof local.trigger === 'function'
              ? local.trigger(triggerProps)
              : DefaultMoreButton(triggerProps, local.trigger)
          }}
        </ContextMenuTrigger>
        <PopoverPortal>
          <ContextMenuContent>
            <TableColumnMenuContent column={local.column} table={local.table} {...menu} />
          </ContextMenuContent>
        </PopoverPortal>
      </ContextMenuRoot>
    </Show>
  )
}

/**
 * 通用列菜单：任意按钮/图标点击触发，内容与右键版完全共用同一份策略注册表。
 * 用于表头里的 More 按钮、下拉箭头、自定义图标等场景。
 */
export function TableColumnMenu<TFeatures extends TableFeatures, TData extends RowData>(
  props: TableColumnMenuProps<TFeatures, TData>,
) {
  const [local, menu] = splitProps(props, ['column', 'table', 'disabled', 'children', 'popoverProps'])
  return (
    <Show when={!local.disabled}>
      <DropdownRoot disabled={local.disabled} popoverProps={local.popoverProps}>
        <DropdownTrigger>
          {(slot) => {
            const triggerProps = { ...slot.props, ref: slot.ref }
            return typeof local.children === 'function'
              ? local.children(triggerProps)
              : DefaultMoreButton(triggerProps, local.children)
          }}
        </DropdownTrigger>
        <DropdownPortal>
          <DropdownContent>
            <TableColumnMenuContent column={local.column} table={local.table} {...menu} />
          </DropdownContent>
        </DropdownPortal>
      </DropdownRoot>
    </Show>
  )
}
