/** 分组表头的逐行渲染：按 pinned 区拼接，保持与 Primitive 示例一致的 colSpan 与类名。 */
import { cn } from '@fex-design/utils'
import { mergeStyle } from '@fex-design/solid/primitives/merge-style'
import { For, Show, type JSX } from 'solid-js'
import {
  getTableColumnAlignClassName,
  getTableColumnEllipsis,
  getTableColumnEllipsisTitle,
  getTableHeaderPinStyles,
  TableColumnContextMenu,
  TableColumnResizeHandle,
  TableHead,
  TableHeader,
  TableRow,
  type TableHeadProps,
} from '@fex-design/solid/primitive/table'
import type { VirtualColumnWindow } from '@fex-design/core/table/use-table-options'
import type { TableClassNames, TableHeadAttrs, TableSemanticPart, TableStyles } from './table-types'
import { headerTitle } from './table-render-helpers'

export function partClass(
  part: TableSemanticPart,
  base: string | undefined,
  classNames?: TableClassNames,
) {
  return cn(base, classNames?.[part])
}

export interface TableHeaderContextMenu {
  table: any
  items?: readonly ('pin' | 'visibility' | 'autosize' | 'sort')[] | undefined
}

export interface HeaderRowsProps {
  table: any
  headerGroups: readonly { id: string; headers: any[] }[]
  headerClassName: (header: any) => string | undefined
  onHeaderCell?: ((header: any) => TableHeadAttrs | undefined) | undefined
  onHeaderRow?:
    | ((
        headerGroup: any,
        index: number,
      ) => JSX.HTMLAttributes<HTMLTableRowElement> | undefined)
    | undefined
  /** Solid 版右键菜单入口：在表头单元格本体上展开触发 props，不克隆节点。 */
  contextMenu?: TableHeaderContextMenu | undefined
  classNames?: TableClassNames | undefined
  styles?: TableStyles | undefined
  /** 列虚拟化窗口；给定时表头按列索引切片并补左右占位。 */
  columnWindow?: VirtualColumnWindow
  /** 与 leafColumns 顺序一致的表头列索引。 */
  headerColumnIndex?: (header: any) => number
}

export function TableHeaderRows(props: HeaderRowsProps) {
  const FlexRender = props.table.FlexRender
  const inWindow = (header: any) => {
    const window = props.columnWindow
    if (!window?.virtualized || !props.headerColumnIndex) return true
    const index = props.headerColumnIndex(header)
    return index >= window.start && index < window.end
  }

  const renderHead = (header: any, triggerProps?: Record<string, unknown>) => {
    // React 版 cloneElement 前会剔除 `type`（th 不允许 button 的 type 属性）。
    const { type: _type, ...triggerRest } = triggerProps ?? {}
    // 回调放在 accessor 里，让 spread / class / style 在各自的响应式 effect 中读取。
    const headerExtra = (): TableHeadAttrs => props.onHeaderCell?.(header) ?? {}
    const headerSpan = () => {
      const span = header.column.columnDef.meta?.span
      return span && typeof span === 'object'
        ? (span as { colSpan?: number | string; rowSpan?: number | string; hidden?: boolean })
        : undefined
    }
    const ellipsis = getTableColumnEllipsis(header.column)
    // 断言原因：ContextMenuTrigger 的触发 props 声明为 Record<string, unknown>，运行时是
    // PopoverTrigger 给 button 的属性集合（已剔除 type），不能直接赋给 th 的属性类型。
    const triggerHeadProps = triggerRest as unknown as Partial<TableHeadProps>
    return (
      <TableHead
        {...headerExtra()}
        {...triggerHeadProps}
        colSpan={headerSpan()?.colSpan ?? header.colSpan}
        rowSpan={headerSpan()?.rowSpan}
        ellipsis={ellipsis}
        title={
          ellipsis && getTableColumnEllipsisTitle(header.column) ? headerTitle(header) : undefined
        }
        style={mergeStyle(
          getTableHeaderPinStyles(header),
          props.styles?.head,
          headerExtra().style,
        )}
        class={cn(
          props.headerClassName(header),
          getTableColumnAlignClassName(header.column),
          props.classNames?.head,
          headerExtra().class,
        )}
      >
        <Show when={!header.isPlaceholder}>
          <FlexRender header={header} />
          <TableColumnResizeHandle
            header={header}
            class={props.classNames?.resizeHandle}
            style={props.styles?.resizeHandle}
          />
        </Show>
      </TableHead>
    )
  }

  const renderHeader = (header: any) => {
    const build = (triggerProps?: Record<string, unknown>) => renderHead(header, triggerProps)
    const menu = props.contextMenu
    if (!menu) return build()
    return (
      <TableColumnContextMenu
        column={header.column}
        table={menu.table}
        {...(menu.items ? { items: menu.items } : {})}
        trigger={(triggerProps) => build(triggerProps)}
      />
    )
  }

  return (
    <TableHeader class={partClass('header', undefined, props.classNames)} style={props.styles?.header}>
      <For each={props.headerGroups}>
        {(group, groupIndex) => {
          const rowExtra = (): JSX.HTMLAttributes<HTMLTableRowElement> =>
            props.onHeaderRow?.(group, groupIndex()) ?? {}
          return (
            <TableRow
              {...rowExtra()}
              class={cn(partClass('headerRow', undefined, props.classNames), rowExtra().class)}
              style={mergeStyle(props.styles?.headerRow, rowExtra().style)}
            >
              <Show when={props.columnWindow?.virtualized && (props.columnWindow?.leadingWidth ?? 0) > 0}>
                <TableHead aria-hidden="true" style={{ width: `${props.columnWindow?.leadingWidth}px`, padding: 0 }} />
              </Show>
              <For
                each={group.headers.filter((header: any) => {
                  const span = header.column.columnDef.meta?.span as { hidden?: boolean } | undefined
                  return (
                    span?.hidden !== true &&
                    props.onHeaderCell?.(header)?.hidden !== true &&
                    inWindow(header)
                  )
                })}
              >
                {(header) => renderHeader(header)}
              </For>
              <Show when={props.columnWindow?.virtualized && (props.columnWindow?.trailingWidth ?? 0) > 0}>
                <TableHead aria-hidden="true" style={{ width: `${props.columnWindow?.trailingWidth}px`, padding: 0 }} />
              </Show>
            </TableRow>
          )
        }}
      </For>
    </TableHeader>
  )
}
