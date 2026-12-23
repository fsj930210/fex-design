import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  getTableOrderedLeafColumns,
} from '@fex-design/react/primitive/table'
import { tableClassName, tableContainerClassName } from '@fex-design/components-styles/table'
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
 * 用 `tableContainerClassName` 而不是 TableRoot：TableRoot 自带滚动容器和边框，
 * 浮层既不需要滚动（内容高度固定），边框还会从内容盒里扣掉 1px×2，让浮层比原表窄，
 * 于是每一列的起点都和原表对不上。描边交给 ring。
 */
const overlayClassName = cn(
  tableContainerClassName,
  'w-auto border-0 overflow-hidden shadow-xl ring-1 ring-border/70',
)

/**
 * 列拖拽跟随鼠标的预览：真实表头 + 该列每一行的单元格，和静态表格用同一套 FlexRender，
 * 所以看起来是整列被拎起来飞，而不是一个文字标签。
 *
 * 宽度用 sortable 测得的真实渲染宽度（style 里的 width）：列定义 size 只是布局的
 * 起始值，表格按容器宽度等比放大后实际列宽更大。用 size 画投影会让浮层比原列窄，
 * 拖拽时「视觉位置」和「命中判定」就对不上了。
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
        <TableHeader>
          <TableRow>
            {header ? (
              <TableHead>
                <table.FlexRender header={header} />
              </TableHead>
            ) : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row: any) => {
            const cell = row.getAllCellsByColumnId()[columnId]
            return cell ? (
              <TableRow key={row.id}>
                <TableCell>
                  <table.FlexRender cell={cell} />
                </TableCell>
              </TableRow>
            ) : null
          })}
        </TableBody>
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
        <TableHeader>
          <TableRow>
            {block.columnIds.length > 1 ? (
              <TableHead colSpan={block.columnIds.length}>{block.label}</TableHead>
            ) : null}
          </TableRow>
          <TableRow>
            {headers.map((header: any) => (
              <TableHead key={header.column.id}>
                <table.FlexRender header={header} />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row: any) => {
            const cells = row.getAllCellsByColumnId() as Record<string, any>
            return (
              <TableRow key={row.id}>
                {block.columnIds.map((id) =>
                  cells[id] ? (
                    <TableCell key={id}>
                      <table.FlexRender cell={cells[id]} />
                    </TableCell>
                  ) : null,
                )}
              </TableRow>
            )
          })}
        </TableBody>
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
        <TableBody>
          <TableRow>
            {orderedCells.map((cell: any) => (
              <TableCell
                key={cell.id}
                style={
                  cell.column.id === 'name' && row.depth > 0
                    ? { paddingLeft: `${16 + row.depth * 20}px` }
                    : undefined
                }
              >
                <table.FlexRender cell={cell} />
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
      </table>
    </div>
  )
}
