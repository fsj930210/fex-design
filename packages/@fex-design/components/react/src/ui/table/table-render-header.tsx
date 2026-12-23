/** 分组表头的逐行渲染：按 pinned 区拼接，保持与 Primitive 示例一致的 colSpan 与类名。 */
import { cn } from '@fex-design/utils'
import { Fragment, type HTMLAttributes } from 'react'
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
} from '@fex-design/react/primitive/table'
import type { TableClassNames, TableHeadAttrs, TableSemanticPart, TableStyles } from './table-types'
import { headerTitle } from './table-render-helpers'
import type { VirtualColumnWindow } from '@fex-design/core/table/virtual-columns'

export function partClass(
  part: TableSemanticPart,
  base: string | undefined,
  classNames?: TableClassNames,
) {
  return cn(base, classNames?.[part])
}

export interface TableHeaderContextMenu {
  table: any
  items?: readonly ('pin' | 'visibility' | 'autosize' | 'sort')[]
}

export interface HeaderRowsProps {
  table: any
  headerGroups: readonly { id: string; headers: any[] }[]
  headerClassName: (header: any) => string | undefined
  onHeaderCell?: (header: any) => TableHeadAttrs | undefined
  onHeaderRow?: (headerGroup: any, index: number) => HTMLAttributes<HTMLElement> | undefined
  contextMenu?: TableHeaderContextMenu
  classNames?: TableClassNames
  styles?: TableStyles
  /** 列虚拟化窗口；给定时表头按列索引切片并补左右占位。 */
  columnWindow?: VirtualColumnWindow
  /** 与 leafColumns 顺序一致的表头列索引，用于把 header 映射到窗口坐标。 */
  headerColumnIndex?: (header: any) => number
}

export function TableHeaderRows({
  table,
  headerGroups,
  headerClassName,
  onHeaderCell,
  onHeaderRow,
  contextMenu,
  classNames,
  styles,
  columnWindow,
  headerColumnIndex,
}: HeaderRowsProps) {
  const virtualized = Boolean(columnWindow?.virtualized && headerColumnIndex)
  const inWindow = (header: any) => {
    if (!virtualized || !columnWindow || !headerColumnIndex) return true
    const index = headerColumnIndex(header)
    return index >= columnWindow.start && index < columnWindow.end
  }

  const renderHead = (header: any, triggerProps?: Record<string, unknown>) => {
    const { type: _type, ...triggerRest } = triggerProps ?? {}
    const headerExtra = onHeaderCell?.(header)
    const span = header.column.columnDef.meta?.span as
      | { colSpan?: number; rowSpan?: number; hidden?: boolean }
      | undefined
    const ellipsis = getTableColumnEllipsis(header.column)
    return (
      <TableHead
        {...headerExtra}
        {...(triggerRest as object)}
        key={`${header.id}`}
        colSpan={span?.colSpan ?? header.colSpan}
        rowSpan={span?.rowSpan}
        ellipsis={ellipsis}
        title={
          ellipsis && getTableColumnEllipsisTitle(header.column) ? headerTitle(header) : undefined
        }
        style={{
          ...getTableHeaderPinStyles(header),
          ...styles?.head,
          ...headerExtra?.style,
        }}
        className={cn(
          headerClassName(header),
          getTableColumnAlignClassName(header.column),
          classNames?.head,
          headerExtra?.className as string | undefined,
        )}
      >
        {header.isPlaceholder ? null : (
          <>
            <table.FlexRender header={header} />
            <TableColumnResizeHandle
              header={header}
              className={classNames?.resizeHandle}
              style={styles?.resizeHandle}
            />
          </>
        )}
      </TableHead>
    )
  }

  const renderHeader = (header: any) => {
    const build = (triggerProps?: Record<string, unknown>) => renderHead(header, triggerProps)
    if (!contextMenu) return <Fragment key={`${header.id}`}>{build()}</Fragment>
    return (
      <TableColumnContextMenu
        key={`${header.id}`}
        column={header.column as never}
        table={contextMenu.table as never}
        {...(contextMenu.items ? { items: contextMenu.items } : {})}
        trigger={(props) => build(props as Record<string, unknown>)}
      />
    )
  }

  return (
    <TableHeader className={partClass('header', undefined, classNames)} style={styles?.header}>
      {headerGroups.map((group, groupIndex) => (
        <TableRow
          key={group.id}
          className={partClass('headerRow', undefined, classNames)}
          style={styles?.headerRow}
          {...(onHeaderRow?.(group, groupIndex) as object | undefined)}
        >
          {virtualized && columnWindow && columnWindow.leadingWidth > 0 ? (
            <TableHead aria-hidden="true" style={{ width: columnWindow.leadingWidth, padding: 0 }} />
          ) : null}
          {group.headers
            .filter((header: any) => {
              const span = header.column.columnDef.meta?.span as
                | { hidden?: boolean }
                | undefined
              return (
                span?.hidden !== true &&
                onHeaderCell?.(header)?.hidden !== true &&
                inWindow(header)
              )
            })
            .map((header: any) => renderHeader(header))}
          {virtualized && columnWindow && columnWindow.trailingWidth > 0 ? (
            <TableHead aria-hidden="true" style={{ width: columnWindow.trailingWidth, padding: 0 }} />
          ) : null}
        </TableRow>
      ))}
    </TableHeader>
  )
}
