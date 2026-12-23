import { getTableOrderedLeafColumns } from '@fex-design/react/ui/table'
import {
  tableBodyClassName,
  tableCellClassName,
  tableClassName,
  tableContainerClassName,
  tableHeadClassName,
  tableHeaderClassName,
  tableRowClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { useLayoutEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { snapOverlayToRow } from './_table-row-dnd'
import type { ColumnBlock } from './_table-group-dnd'

import { TableColGroup } from './_table-col-group'

// 示例私有辅助：内部只按方法名动态读取 table，与同目录 RenderTable 一样用宽松类型，
// 避免把具体 ReactTable<...> 赋给 ReactTable<any,any,any> 时的 exactOptionalPropertyTypes 噪音。
type AnyTable = any

/**
 * 浮层外壳。
 *
 * 浮层只复刻可见表结构，不需要 UI Table 的滚动容器和边框；描边交给 ring，
 * 避免边框从内容盒里扣掉 1px×2 后让预览列宽与原表对不上。
 */
const overlayClassName = cn(
  tableContainerClassName,
  'w-auto border-0 overflow-hidden shadow-xl ring-1 ring-border/70',
)

/**
 * 列拖拽跟随鼠标的预览：真实表头 + 该列每一行的单元格。
 * 宽度沿用 sortable 测得的真实列宽，保证视觉位置和命中判定一致。
 */
export function ColumnDragOverlay({
  table,
  columnId,
  style,
}: {
  table: AnyTable
  columnId: string
  style?: CSSProperties
}) {
  const header = table.getFlatHeaders().find((item: any) => item.column.id === columnId)
  const rows = table.getRowModel().rows
  const column = table.getColumn?.(columnId)
  return (
    <div
      data-slot="table-column-drag-overlay"
      className={overlayClassName}
      style={{ ...style, height: 'auto' }}
    >
      <table className={tableClassName}>
        <TableColGroup columns={column ? [column] : []} />
        <thead className={tableHeaderClassName}>
          <tr className={tableRowClassName}>
            {header ? (
              <th className={tableHeadClassName}>
                <table.FlexRender header={header} />
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody className={tableBodyClassName}>
          {rows.map((row: any) => {
            const cell = row.getAllCellsByColumnId()[columnId]
            return cell ? (
              <tr className={tableRowClassName} key={row.id}>
                <td className={tableCellClassName}>
                  <table.FlexRender cell={cell} />
                </td>
              </tr>
            ) : null
          })}
        </tbody>
      </table>
    </div>
  )
}

/**
 * 分组整组拖拽跟随鼠标的预览：分组表头 + 组内每个叶列的表头，以及每一行里
 * 属于该块的单元格。和静态表格共用 FlexRender，让「整组飞起来」而不是一个标签。
 */
export function BlockDragOverlay({
  table,
  block,
  style,
}: {
  table: AnyTable
  block: ColumnBlock
  style?: CSSProperties
}) {
  const headers = block.columnIds
    .map((id) => table.getFlatHeaders().find((item: any) => item.column.id === id))
    .filter(Boolean)
  const rows = table.getRowModel().rows as any[]
  const columns = block.columnIds.map((id) => table.getColumn?.(id)).filter(Boolean)
  return (
    <div
      data-slot="table-group-drag-overlay"
      className={overlayClassName}
      style={{ ...style, height: 'auto' }}
    >
      <table className={tableClassName}>
        <TableColGroup columns={columns} />
        <thead className={tableHeaderClassName}>
          <tr className={tableRowClassName}>
            {block.columnIds.length > 1 ? (
              <th className={tableHeadClassName} colSpan={block.columnIds.length}>
                {block.label}
              </th>
            ) : null}
          </tr>
          <tr className={tableRowClassName}>
            {headers.map((header: any) => (
              <th className={tableHeadClassName} key={header.column.id}>
                <table.FlexRender header={header} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={tableBodyClassName}>
          {rows.map((row: any) => {
            const cells = row.getAllCellsByColumnId() as Record<string, any>
            return (
              <tr className={tableRowClassName} key={row.id}>
                {block.columnIds.map((id) =>
                  cells[id] ? (
                    <td className={tableCellClassName} key={id}>
                      <table.FlexRender cell={cells[id]} />
                    </td>
                  ) : null,
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/**
 * 行拖拽跟随鼠标的预览：整行所有可见列的单元格。层级缩进按 row.depth 复刻，
 * 让子行在 overlay 里也能看出层级。
 */
export function RowDragOverlay({
  table,
  rowId,
  style,
  snap = false,
}: {
  table: AnyTable
  rowId: string
  style?: CSSProperties
  snap?: boolean
}) {
  const overlayRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!snap || !overlayRef.current) return
    snapOverlayToRow(overlayRef.current, rowId)
  })
  const row = (table.getRowModel().rows as any[]).find((item) => item.id === rowId)
  if (!row) return null
  const cells = row.getAllCellsByColumnId() as Record<string, any>
  const orderedColumns = getTableOrderedLeafColumns(table)
  const orderedCells = orderedColumns.map((column: any) => cells[column.id]).filter(Boolean)
  return (
    <div ref={overlayRef} data-slot="table-row-drag-overlay" className={overlayClassName} style={style}>
      <table className={tableClassName}>
        <TableColGroup columns={orderedColumns} />
        <tbody className={tableBodyClassName}>
          <tr className={tableRowClassName}>
            {orderedCells.map((cell: any) => (
              <td
                className={tableCellClassName}
                key={cell.id}
                style={
                  cell.column.id === 'name' && row.depth > 0
                    ? { paddingLeft: `${16 + row.depth * 20}px` }
                    : undefined
                }
              >
                <table.FlexRender cell={cell} />
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
