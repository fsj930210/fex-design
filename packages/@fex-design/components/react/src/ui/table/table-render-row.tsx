/** 默认渲染管线的行渲染：从 table-render.tsx 拆出，保持单文件行数门禁。 */
import type { HTMLAttributes } from 'react'
import type {
  TableCellAttrs,
  TableClassNames,
  TableStyles,
} from './table-types'
import {
  tablePinnedBottomRowEdgeClassName,
  tablePinnedRowClassName,
  tablePinnedTopRowEdgeClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import {
  getTableCellTreeIndentStyle,
  toggleRowExpandByClick,
  type TableTreeIndentPlan,
  type VirtualColumnWindow,
} from '@fex-design/core/table/use-table-options'
import {
  getTableColumnAlignClassName,
  getTableColumnEllipsis,
  getTableColumnEllipsisTitle,
  getTableColumnPinStyles,
  getTableVisibleCells,
  TableCell,
  TableRow,
} from '@fex-design/react/primitive/table'
import type { CSSProperties } from 'react'
import { cellTitle } from './table-render-helpers'

export interface RenderTableRowOptions {
  table: any
  row: any
  index: number
  rows: any[]
  pin?: { offsets: number[]; position: 'top' | 'bottom' } | undefined
  columnWindow?: VirtualColumnWindow | undefined
  onRow?: ((row: any, index: number) => HTMLAttributes<HTMLElement> | undefined) | undefined
  onCell?: ((cell: any) => TableCellAttrs | undefined) | undefined
  classNames?: TableClassNames | undefined
  styles?: TableStyles | undefined
  indentPlan?: TableTreeIndentPlan | undefined
  cellClassName: (column: any) => string | undefined
}

export function renderTableRow(options: RenderTableRowOptions) {
  const { table, row, index, rows, pin, columnWindow, onRow, onCell, classNames, styles, indentPlan, cellClassName } = options
  const last = index === rows.length - 1
  const rowExtra = onRow?.(row, index)
  // expandRowByClick：行点击切换展开；用户 onRow 的 onClick 与它共存
  const expandByClick = (table.options as Record<string, unknown>).expandRowByClick === true
  const handleRowClick = (event: { target: EventTarget | null }) => {
    rowExtra?.onClick?.(event as never)
    toggleRowExpandByClick(table as { options: Record<string, unknown> }, row, event)
  }
  const virtualized = Boolean(columnWindow?.virtualized)
  const allCells = getTableVisibleCells(table, row).filter(
    (cell: any) => onCell?.(cell)?.hidden !== true,
  )
  const cells = virtualized && columnWindow
    ? allCells.slice(columnWindow.start, columnWindow.end)
    : allCells
  return (
    <TableRow
      {...rowExtra}
      onClick={rowExtra?.onClick || expandByClick ? handleRowClick : undefined}
      key={row.id}
      data-state={row.getIsSelected?.() ? 'selected' : undefined}
      data-pinned={row.getIsPinned?.() || undefined}
      className={cn(
        pin
          ? cn(
              tablePinnedRowClassName,
              pin.position === 'top'
                ? cn(last && tablePinnedTopRowEdgeClassName)
                : cn(index === 0 && tablePinnedBottomRowEdgeClassName),
            )
          : undefined,
        expandByClick && row.getCanExpand?.() ? 'cursor-pointer' : undefined,
        classNames?.row,
        rowExtra?.className as string | undefined,
      )}
      style={
        {
          ...(pin
            ? {
                top:
                  pin.position === 'top'
                    ? `calc(var(--table-header-height, 0px) + ${pin.offsets[index] ?? 0}px)`
                    : undefined,
                bottom:
                  pin.position === 'bottom'
                    ? `${pin.offsets[rows.length - 1 - index] ?? 0}px`
                    : undefined,
              }
            : {}),
          ...styles?.row,
          ...rowExtra?.style,
        } as CSSProperties
      }
    >
      {virtualized && columnWindow && columnWindow.leadingWidth > 0 ? (
        <TableCell aria-hidden="true" style={{ width: columnWindow.leadingWidth, padding: 0 }} />
      ) : null}
      {cells.map((cell: any) => {
        const cellExtra = onCell?.(cell)
        const cellSpan = cellExtra
        const ellipsis = getTableColumnEllipsis(cell.column)
        return (
          <TableCell
            {...cellExtra}
            key={cell.id}
            colSpan={cellSpan?.colSpan}
            rowSpan={cellSpan?.rowSpan}
            ellipsis={ellipsis}
            title={ellipsis && getTableColumnEllipsisTitle(cell.column) ? cellTitle(cell) : undefined}
            style={{
              ...getTableColumnPinStyles(cell.column),
              ...(indentPlan?.columnIds.has(cell.column.id)
                ? getTableCellTreeIndentStyle(cell.row, indentPlan)
                : undefined),
              ...styles?.cell,
              ...cellExtra?.style,
            }}
            className={cn(
              cellClassName(cell.column),
              getTableColumnAlignClassName(cell.column),
              classNames?.cell,
              cellExtra?.className as string | undefined,
            )}
          >
            <table.FlexRender cell={cell} />
          </TableCell>
        )
      })}
      {virtualized && columnWindow && columnWindow.trailingWidth > 0 ? (
        <TableCell aria-hidden="true" style={{ width: columnWindow.trailingWidth, padding: 0 }} />
      ) : null}
    </TableRow>
  )
}
