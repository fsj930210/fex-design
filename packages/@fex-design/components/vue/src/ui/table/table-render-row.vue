<script setup lang="ts">
import {
  TableCell,
  TableRow,
  getTableColumnAlignClassName,
  getTableColumnEllipsis,
  getTableColumnEllipsisTitle,
  getTableColumnPinStyles,
  getTableVisibleCells,
} from '@fex-design/vue/primitive/table'
import {
  tablePinnedBottomRowEdgeClassName,
  tablePinnedRowClassName,
  tablePinnedTopRowEdgeClassName,
} from '@fex-design/components-styles/table'
import { FlexRender } from '@tanstack/vue-table'
import type { Table } from '@tanstack/vue-table'
import { cn } from '@fex-design/utils'
import {
  getTableCellTreeIndentStyle,
  toggleRowExpandByClick,
  type TableTreeIndentPlan,
  type VirtualColumnWindow,
} from '@fex-design/core/table/use-table-options'
import {
  computed,
  type ClassValue,
  type HTMLAttributes,
  type StyleValue,
  type TdHTMLAttributes,
} from 'vue'
import { cellTitle as cellValueTitle } from './table-render-helpers'
import type { TableClassNames, TableStyles } from './table-types'

defineOptions({ name: 'TableRenderRow', inheritAttrs: false })

const props = defineProps<{
  table: Table<any, any>
  row: any
  index: number
  rowsLength: number
  pin?: { offsets: readonly number[]; position: 'top' | 'bottom' } | undefined
  classNames?: TableClassNames | undefined
  styles?: TableStyles | undefined
  onRow?: ((row: any, index: number) => HTMLAttributes | undefined) | undefined
  onCell?: ((cell: any) => TdHTMLAttributes | undefined) | undefined
  cellClassName: (column: any) => string | undefined
  indentPlan?: TableTreeIndentPlan | undefined
  columnWindow?: VirtualColumnWindow | undefined
}>()

const rowExtra = computed(() => props.onRow?.(props.row, props.index))
const rowState = computed(() => (props.row.getIsSelected?.() ? 'selected' : undefined))
const rowPinned = computed(() => props.row.getIsPinned?.() || undefined)

const rowClass = computed(() => {
  const pin = props.pin
  // expandRowByClick 开启时，可展开行自带 pointer 光标（用户 onRow 传入的 class 优先）。
  const expandPointer =
    (props.table.options as Record<string, unknown>).expandRowByClick === true &&
    props.row.getCanExpand?.()
      ? 'cursor-pointer'
      : undefined
  return cn(
    pin
      ? cn(
          tablePinnedRowClassName,
          pin.position === 'top'
            ? cn(props.index === props.rowsLength - 1 && tablePinnedTopRowEdgeClassName)
            : cn(props.index === 0 && tablePinnedBottomRowEdgeClassName),
        )
      : undefined,
    expandPointer,
    props.classNames?.row,
    rowExtra.value?.class as ClassValue,
  )
})

const rowStyle = computed<StyleValue>(() => {
  const pin = props.pin
  return [
    pin
      ? {
          top:
            pin.position === 'top'
              ? `calc(var(--table-header-height, 0px) + ${pin.offsets[props.index] ?? 0}px)`
              : undefined,
          bottom:
            pin.position === 'bottom'
              ? `${pin.offsets[props.rowsLength - 1 - props.index] ?? 0}px`
              : undefined,
        }
      : undefined,
    props.styles?.row,
    rowExtra.value?.style as StyleValue,
  ]
})

function rowAttrs(): Record<string, unknown> {
  // onClick 不进 v-bind：模板 @click 已由 handleRowClick 统一调用，避免 mergeProps 合成数组双触发
  const { class: _class, style: _style, onClick: _onClick, ...rest } = rowExtra.value ?? {}
  return rest as Record<string, unknown>
}

/**
 * 行点击：先执行用户 onRow 的 onClick，再按 expandRowByClick 配置切换展开。
 * helper 在配置未开、目标在交互控件内或行不可展开时不动；模板恒绑定本函数，
 * 不写条件表达式（Vue 事件指令编译陷阱）。
 */
function handleRowClick(event: MouseEvent) {
  // 直接读 rowExtra：rowAttrs() 已把 onClick 剥离（避免 v-bind 与 @click 双触发），
  // 从它上面取 onClick 永远是 undefined，会导致用户 onRow 的行点击静默失效。
  rowExtra.value?.onClick?.(event as never)
  toggleRowExpandByClick(
    props.table as { options: Record<string, unknown> },
    props.row,
    event,
  )
}

const visibleCells = computed(() => {
  const all = getTableVisibleCells(props.table, props.row).filter(
    (cell: any) => props.onCell?.(cell)?.hidden !== true,
  )
  const window = props.columnWindow
  return window?.virtualized ? all.slice(window.start, window.end) : all
})

function placeholderStyle(width: number | undefined) {
  return width === undefined ? undefined : { width: `${width}px`, padding: 0 }
}

function cellSpan(cell: any) {
  return props.onCell?.(cell)
}
function cellEllipsis(cell: any) {
  return getTableColumnEllipsis(cell.column)
}
function cellTitleText(cell: any) {
  return cellEllipsis(cell) && getTableColumnEllipsisTitle(cell.column)
    ? cellValueTitle(cell)
    : undefined
}
function cellClass(cell: any) {
  const extra = props.onCell?.(cell)
  return cn(
    props.cellClassName(cell.column),
    getTableColumnAlignClassName(cell.column),
    props.classNames?.cell,
    extra?.class as ClassValue,
  )
}
function cellStyle(cell: any) {
  const extra = props.onCell?.(cell)
  return [
    getTableColumnPinStyles(cell.column),
    props.indentPlan?.columnIds.has(cell.column.id)
      ? getTableCellTreeIndentStyle(cell.row, props.indentPlan)
      : undefined,
    props.styles?.cell,
    extra?.style as StyleValue,
  ]
}
function cellAttrs(cell: any): Record<string, unknown> {
  const {
    class: _class,
    style: _style,
    colSpan: _colSpan,
    rowSpan: _rowSpan,
    colspan: _colspan,
    rowspan: _rowspan,
    title: _title,
    ellipsis: _ellipsis,
    ...rest
  } = (props.onCell?.(cell) ?? {}) as Record<string, unknown>
  return rest
}
</script>

<template>
  <TableRow
    v-bind="rowAttrs()"
    @click="handleRowClick"
    :data-state="rowState"
    :data-pinned="rowPinned"
    :class="rowClass"
    :style="rowStyle"
  >
    <TableCell
      v-if="props.columnWindow?.virtualized && props.columnWindow.leadingWidth > 0"
      aria-hidden="true"
      :style="placeholderStyle(props.columnWindow.leadingWidth)"
    />
    <TableCell
      v-for="cell in visibleCells"
      :key="cell.id"
      v-bind="cellAttrs(cell)"
      :colspan="cellSpan(cell)?.colSpan"
      :rowspan="cellSpan(cell)?.rowSpan"
      :ellipsis="cellEllipsis(cell)"
      :title="cellTitleText(cell)"
      :class="cellClass(cell)"
      :style="cellStyle(cell)"
    >
      <FlexRender :cell="cell" />
    </TableCell>
    <TableCell
      v-if="props.columnWindow?.virtualized && props.columnWindow.trailingWidth > 0"
      aria-hidden="true"
      :style="placeholderStyle(props.columnWindow.trailingWidth)"
    />
  </TableRow>
</template>
