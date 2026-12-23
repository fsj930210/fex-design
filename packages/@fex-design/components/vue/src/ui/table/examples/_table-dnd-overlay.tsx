/// <reference types="vue/jsx" />
import { FlexRender, getTableOrderedLeafColumns } from '@fex-design/vue/ui/table'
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
import { defineComponent, onMounted, onUpdated, ref, type PropType, type StyleValue } from 'vue'
import type { ColumnBlock } from './_table-group-dnd'
import { snapOverlayToRow } from './_table-row-dnd'
import { TableColGroup } from './_table-col-group'

// 示例私有辅助：内部只按方法名动态读取 table，与同目录 RenderTable 一样用宽松类型，
// 避免把具体 Table<...> 赋给 Table<any,any> 时的 exactOptionalPropertyTypes 噪音。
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

function mergeOverlayStyle(style: unknown, height?: 'auto'): StyleValue {
  if (style && typeof style === 'object' && !Array.isArray(style)) {
    return height ? { ...(style as Record<string, unknown>), height } : (style as StyleValue)
  }
  return style as StyleValue
}

/**
 * 列拖拽跟随鼠标的预览：真实表头 + 该列每一行的单元格。
 * 宽度沿用 sortable 测得的真实列宽，保证视觉位置和命中判定一致。
 */
export const ColumnDragOverlay = defineComponent({
  name: 'ColumnDragOverlay',
  props: {
    table: { type: Object as PropType<AnyTable>, required: true },
    columnId: { type: String, required: true },
    style: { type: [Object, Array, String] as PropType<StyleValue>, default: undefined },
    snap: { type: Boolean, default: false },
  },
  setup(props) {
    const overlayEl = ref<HTMLDivElement | null>(null)
    const applySnap = () => {
      if (props.snap && overlayEl.value) snapOverlayToRow(overlayEl.value, props.rowId)
    }
    onMounted(applySnap)
    onUpdated(applySnap)
    return () => {
      const table = props.table
      const header = table.getFlatHeaders().find((item: any) => item.column.id === props.columnId)
      const rows = table.getRowModel().rows as any[]
      const column = table.getColumn?.(props.columnId)
      return (
        <div
          data-slot="table-column-drag-overlay"
          class={overlayClassName}
          style={mergeOverlayStyle(props.style, 'auto')}
        >
          <table class={tableClassName}>
            <TableColGroup columns={column ? [column] : []} />
            <thead class={tableHeaderClassName}>
              <tr class={tableRowClassName}>
                {header ? (
                  <th class={tableHeadClassName}>
                    <FlexRender header={header} />
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody class={tableBodyClassName}>
              {rows.map((row: any) => {
                const cell = row.getAllCellsByColumnId()[props.columnId]
                return cell ? (
                  <tr class={tableRowClassName} key={row.id}>
                    <td class={tableCellClassName}>
                      <FlexRender cell={cell} />
                    </td>
                  </tr>
                ) : null
              })}
            </tbody>
          </table>
        </div>
      )
    }
  },
})

/**
 * 分组整组拖拽跟随鼠标的预览：分组表头 + 组内每个叶列的表头，以及每一行里
 * 属于该块的单元格。和静态表格共用 FlexRender，让「整组飞起来」而不是一个标签。
 */
export const BlockDragOverlay = defineComponent({
  name: 'BlockDragOverlay',
  props: {
    table: { type: Object as PropType<AnyTable>, required: true },
    block: { type: Object as PropType<ColumnBlock>, required: true },
    style: { type: [Object, Array, String] as PropType<StyleValue>, default: undefined },
    snap: { type: Boolean, default: false },
  },
  setup(props) {
    const overlayEl = ref<HTMLDivElement | null>(null)
    const applySnap = () => {
      if (props.snap && overlayEl.value) snapOverlayToRow(overlayEl.value, props.rowId)
    }
    onMounted(applySnap)
    onUpdated(applySnap)
    return () => {
      const table = props.table
      const headers = props.block.columnIds
        .map((id) => table.getFlatHeaders().find((item: any) => item.column.id === id))
        .filter(Boolean)
      const rows = table.getRowModel().rows as any[]
      const columns = props.block.columnIds.map((id) => table.getColumn?.(id)).filter(Boolean)
      return (
        <div
          data-slot="table-group-drag-overlay"
          class={overlayClassName}
          style={mergeOverlayStyle(props.style, 'auto')}
        >
          <table class={tableClassName}>
            <TableColGroup columns={columns} />
            <thead class={tableHeaderClassName}>
              <tr class={tableRowClassName}>
                {props.block.columnIds.length > 1 ? (
                  <th class={tableHeadClassName} colSpan={props.block.columnIds.length}>
                    {props.block.label}
                  </th>
                ) : null}
              </tr>
              <tr class={tableRowClassName}>
                {headers.map((header: any) => (
                  <th class={tableHeadClassName} key={header.column.id}>
                    <FlexRender header={header} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody class={tableBodyClassName}>
              {rows.map((row: any) => {
                const cells = row.getAllCellsByColumnId() as Record<string, any>
                return (
                  <tr class={tableRowClassName} key={row.id}>
                    {props.block.columnIds.map((id) =>
                      cells[id] ? (
                        <td class={tableCellClassName} key={id}>
                          <FlexRender cell={cells[id]} />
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
  },
})

/**
 * 行拖拽跟随鼠标的预览：整行所有可见列的单元格。层级缩进按 row.depth 复刻，
 * 让子行在 overlay 里也能看出层级。
 */
export const RowDragOverlay = defineComponent({
  name: 'RowDragOverlay',
  props: {
    table: { type: Object as PropType<AnyTable>, required: true },
    rowId: { type: String, required: true },
    style: { type: [Object, Array, String] as PropType<StyleValue>, default: undefined },
    snap: { type: Boolean, default: false },
  },
  setup(props) {
    const overlayEl = ref<HTMLDivElement | null>(null)
    const applySnap = () => {
      if (props.snap && overlayEl.value) snapOverlayToRow(overlayEl.value, props.rowId)
    }
    onMounted(applySnap)
    onUpdated(applySnap)
    return () => {
      const table = props.table
      const row = (table.getRowModel().rows as any[]).find((item) => item.id === props.rowId)
      if (!row) return null
      const cells = row.getAllCellsByColumnId() as Record<string, any>
      const orderedColumns = getTableOrderedLeafColumns(table) as any[]
      const orderedCells = orderedColumns.map((column: any) => cells[column.id]).filter(Boolean)
      return (
        <div
          ref={overlayEl}
          data-slot="table-row-drag-overlay"
          class={overlayClassName}
          style={props.style}
        >
          <table class={tableClassName}>
            <TableColGroup columns={orderedColumns} />
            <tbody class={tableBodyClassName}>
              <tr class={tableRowClassName}>
                {orderedCells.map((cell: any) => (
                  <td
                    class={tableCellClassName}
                    key={cell.id}
                    style={
                      cell.column.id === 'name' && row.depth > 0
                        ? { paddingLeft: `${16 + row.depth * 20}px` }
                        : undefined
                    }
                  >
                    <FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )
    }
  },
})
