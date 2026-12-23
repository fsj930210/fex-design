import { getTableOrderedLeafColumns } from '@fex-design/solid/ui/table'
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
import { For, Show, createEffect, type JSX } from 'solid-js'
import type { ColumnBlock } from './_table-group-dnd'

import { snapOverlayToRow } from './_table-row-dnd'
import { TableColGroup } from './_table-col-group'

// 示例私有辅助：内部只按方法名动态读取 table，与同目录 RenderTable 一样用宽松类型，
// 避免把具体 SolidTable<...> 赋给 any 时的 exactOptionalPropertyTypes 噪音。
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
export function ColumnDragOverlay(props: {
  table: AnyTable
  columnId: string
  style?: JSX.CSSProperties
}) {
  const FlexRender = props.table.FlexRender
  const header = () =>
    props.table.getFlatHeaders().find((item: any) => item.column.id === props.columnId)
  const rows = () => props.table.getRowModel().rows as any[]
  const column = () => props.table.getColumn?.(props.columnId)
  const columns = () => {
    const current = column()
    return current ? [current] : []
  }
  return (
    <div
      data-slot="table-column-drag-overlay"
      class={overlayClassName}
      style={{ ...props.style, height: 'auto' }}
    >
      <table class={tableClassName}>
        <TableColGroup columns={columns()} />
        <thead class={tableHeaderClassName}>
          <tr class={tableRowClassName}>
            <Show when={header()} keyed>
              {(current) => (
                <th class={tableHeadClassName}>
                  <FlexRender header={current} />
                </th>
              )}
            </Show>
          </tr>
        </thead>
        <tbody class={tableBodyClassName}>
          <For each={rows()}>
            {(row) => {
              const cell = () => row.getAllCellsByColumnId()[props.columnId]
              return (
                <Show when={cell()} keyed>
                  {(current) => (
                    <tr class={tableRowClassName}>
                      <td class={tableCellClassName}>
                        <FlexRender cell={current} />
                      </td>
                    </tr>
                  )}
                </Show>
              )
            }}
          </For>
        </tbody>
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
  style?: JSX.CSSProperties
}) {
  const FlexRender = props.table.FlexRender
  const headers = () =>
    props.block.columnIds
      .map((id) => props.table.getFlatHeaders().find((item: any) => item.column.id === id))
      .filter(Boolean) as any[]
  const rows = () => props.table.getRowModel().rows as any[]
  const columns = () => props.block.columnIds.map((id) => props.table.getColumn?.(id)).filter(Boolean)
  return (
    <div
      data-slot="table-group-drag-overlay"
      class={overlayClassName}
      style={{ ...props.style, height: 'auto' }}
    >
      <table class={tableClassName}>
        <TableColGroup columns={columns()} />
        <thead class={tableHeaderClassName}>
          <tr class={tableRowClassName}>
            <Show when={props.block.columnIds.length > 1}>
              <th class={tableHeadClassName} colSpan={props.block.columnIds.length}>
                {props.block.label}
              </th>
            </Show>
          </tr>
          <tr class={tableRowClassName}>
            <For each={headers()}>
              {(header) => (
                <th class={tableHeadClassName}>
                  <FlexRender header={header} />
                </th>
              )}
            </For>
          </tr>
        </thead>
        <tbody class={tableBodyClassName}>
          <For each={rows()}>
            {(row) => {
              const cells = () => row.getAllCellsByColumnId() as Record<string, any>
              return (
                <tr class={tableRowClassName}>
                  <For each={props.block.columnIds}>
                    {(id) => (
                      <Show when={cells()[id]} keyed>
                        {(cell) => (
                          <td class={tableCellClassName}>
                            <FlexRender cell={cell} />
                          </td>
                        )}
                      </Show>
                    )}
                  </For>
                </tr>
              )
            }}
          </For>
        </tbody>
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
  style?: JSX.CSSProperties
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
  const row = () =>
    (props.table.getRowModel().rows as any[]).find((item) => item.id === props.rowId)
  const orderedColumns = () => getTableOrderedLeafColumns(props.table)
  const orderedCells = () => {
    const current = row()
    if (!current) return []
    const cells = current.getAllCellsByColumnId() as Record<string, any>
    return orderedColumns()
      .map((column: any) => cells[column.id])
      .filter(Boolean)
  }
  return (
    <Show when={row()} keyed>
      {(current) => (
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
            <tbody class={tableBodyClassName}>
              <tr class={tableRowClassName}>
                <For each={orderedCells()}>
                  {(cell: any) => (
                    <td
                      class={tableCellClassName}
                      style={
                        cell.column.id === 'name' && current.depth > 0
                          ? { 'padding-left': `${16 + current.depth * 20}px` }
                          : undefined
                      }
                    >
                      <FlexRender cell={cell} />
                    </td>
                  )}
                </For>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </Show>
  )
}
