import { For, Show, createEffect, createMemo, type JSX } from 'solid-js'
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  getTableOrderedLeafColumns,
} from '@fex-design/solid/primitive/table'
import { tableClassName, tableContainerClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import type { ColumnBlock } from './_table-group-dnd'
import { snapOverlayToRow } from './_table-row-dnd'
import { TableColGroup } from './_table-col-group'

// 示例私有辅助：内部只按方法名动态读取 table，与同目录 RenderTable 一样用宽松类型，
// 避免把具体 SolidTable<...> 赋给 any 形状时的 exactOptionalPropertyTypes 噪音。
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
export function ColumnDragOverlay(props: {
  table: AnyTable
  columnId: string
  style?: JSX.CSSProperties | undefined
}) {
  const FlexRender = props.table.FlexRender
  const header = () =>
    props.table.getFlatHeaders().find((item: any) => item.column.id === props.columnId)
  const rows = () => props.table.getRowModel().rows as any[]
  const column = () => props.table.getColumn?.(props.columnId)
  return (
    <div
      data-slot="table-column-drag-overlay"
      class={overlayClassName}
      style={{ ...props.style, height: 'auto' }}
    >
      <table class={tableClassName}>
        <TableColGroup columns={column() ? [column()] : []} />
        <TableHeader>
          <TableRow>
            <Show when={header()}>
              {(currentHeader) => (
                <TableHead>
                  <FlexRender header={currentHeader()} />
                </TableHead>
              )}
            </Show>
          </TableRow>
        </TableHeader>
        <TableBody>
          <For each={rows()}>
            {(row: any) => {
              const cell = row.getAllCellsByColumnId()[props.columnId]
              return cell ? (
                <TableRow>
                  <TableCell>
                    <FlexRender cell={cell} />
                  </TableCell>
                </TableRow>
              ) : null
            }}
          </For>
        </TableBody>
      </table>
    </div>
  )
}

/**
 * 分组整组拖拽跟随鼠标的预览：分组表头 + 组内每个叶列的表头，以及每一行里
 * 属于该块的单元格。和静态表格共用 FlexRender，让「整组飞起来」而不是一个标签。
 */
export function BlockDragOverlay(props: {
  table: AnyTable
  block: ColumnBlock
  style?: JSX.CSSProperties | undefined
}) {
  const FlexRender = props.table.FlexRender
  const headers = () =>
    props.block.columnIds
      .map((id) => props.table.getFlatHeaders().find((item: any) => item.column.id === id))
      .filter(Boolean)
  const rows = () => props.table.getRowModel().rows as any[]
  const columns = () =>
    props.block.columnIds.map((id) => props.table.getColumn?.(id)).filter(Boolean)
  return (
    <div
      data-slot="table-group-drag-overlay"
      class={overlayClassName}
      style={{ ...props.style, height: 'auto' }}
    >
      <table class={tableClassName}>
        <TableColGroup columns={columns()} />
        <TableHeader>
          <TableRow>
            {props.block.columnIds.length > 1 ? (
              <TableHead colSpan={props.block.columnIds.length}>{props.block.label}</TableHead>
            ) : null}
          </TableRow>
          <TableRow>
            <For each={headers()}>
              {(header: any) => (
                <TableHead>
                  <FlexRender header={header} />
                </TableHead>
              )}
            </For>
          </TableRow>
        </TableHeader>
        <TableBody>
          <For each={rows()}>
            {(row: any) => {
              const cells = row.getAllCellsByColumnId() as Record<string, any>
              return (
                <TableRow>
                  <For each={props.block.columnIds}>
                    {(id) =>
                      cells[id] ? (
                        <TableCell>
                          <FlexRender cell={cells[id]} />
                        </TableCell>
                      ) : null
                    }
                  </For>
                </TableRow>
              )
            }}
          </For>
        </TableBody>
      </table>
    </div>
  )
}

/**
 * 行拖拽跟随鼠标的预览：整行所有可见列的单元格。层级缩进按 row.depth 复刻，
 * 让子行在 overlay 里也能看出层级。
 */
export function RowDragOverlay(props: {
  table: AnyTable
  rowId: string
  style?: JSX.CSSProperties | undefined
  snap?: boolean
}) {
  let overlayEl: HTMLDivElement | undefined
  const applySnap = () => {
    if (props.snap && overlayEl) snapOverlayToRow(overlayEl, props.rowId)
  }
  createEffect(() => {
    void props.style
    void props.rowId
    void props.snap
    queueMicrotask(applySnap)
  })
  const FlexRender = props.table.FlexRender
  const row = () => (props.table.getRowModel().rows as any[]).find((item) => item.id === props.rowId)
  const orderedColumns = createMemo(() => getTableOrderedLeafColumns(props.table))
  return (
    <Show when={row()}>
      {(currentRow) => {
        const orderedCells = () => {
          const cells = currentRow().getAllCellsByColumnId() as Record<string, any>
          return orderedColumns()
            .map((column: any) => cells[column.id])
            .filter(Boolean)
        }
        return (
          <div
          ref={(el) => {
            overlayEl = el
            queueMicrotask(applySnap)
          }}
          data-slot="table-row-drag-overlay"
          class={overlayClassName}
          style={props.style}
        >
            <table class={tableClassName}>
              <TableColGroup columns={orderedColumns()} />
              <TableBody>
                <TableRow>
                  <For each={orderedCells()}>
                    {(cell: any) => (
                      <TableCell
                        style={
                          cell.column.id === 'name' && currentRow().depth > 0
                            ? { 'padding-left': `${16 + currentRow().depth * 20}px` }
                            : undefined
                        }
                      >
                        <FlexRender cell={cell} />
                      </TableCell>
                    )}
                  </For>
                </TableRow>
              </TableBody>
            </table>
          </div>
        )
      }}
    </Show>
  )
}
