<script setup lang="ts">
import {
  TableCell,
  TableRow,
  getTableColumnAlignClassName,
  getTableColumnEllipsis,
  getTableColumnEllipsisTitle,
  getTableColumnPinStyles,
  getTableVisibleCells,
  FlexRender,
} from '@fex-design/vue/primitive/table'
import {
  tablePinnedBottomRowEdgeClassName,
  tablePinnedRowClassName,
  tablePinnedTopRowEdgeClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { computed, type ClassValue, type StyleValue } from 'vue'
import { cellTitle } from './_table-render-helpers'

defineOptions({ name: 'TableRenderRow', inheritAttrs: false })

const props = defineProps<{
  table: any
  row: any
  index: number
  rowsLength: number
  pin?: { offsets: readonly number[]; position: 'top' | 'bottom' } | undefined
  getRowProps?: ((row: any) => Record<string, any> | undefined) | undefined
  getCellProps?: ((cell: any) => Record<string, any> | undefined) | undefined
  cellClassName: (column: any) => string | undefined
}>()

const rowExtra = computed(() => props.getRowProps?.(props.row))
const rowState = computed(() => (props.row.getIsSelected?.() ? 'selected' : undefined))
const rowPinned = computed(() => props.row.getIsPinned?.() || undefined)

const rowClass = computed(() => {
  const pin = props.pin
  return cn(
    pin
      ? cn(
          tablePinnedRowClassName,
          pin.position === 'top'
            ? cn(props.index === props.rowsLength - 1 && tablePinnedTopRowEdgeClassName)
            : cn(props.index === 0 && tablePinnedBottomRowEdgeClassName),
        )
      : undefined,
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
    rowExtra.value?.style as StyleValue,
  ]
})

const rowAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = rowExtra.value ?? {}
  return rest
})

const cellEntries = computed(() =>
  getTableVisibleCells(props.table, props.row).map((cell: any) => {
    const extra = props.getCellProps?.(cell)
    const { class: extraClass, style: extraStyle, ...rest } = extra ?? {}
    const ellipsis = getTableColumnEllipsis(cell.column)
    return {
      cell,
      attrs: rest,
      ellipsis,
      title:
        ellipsis && getTableColumnEllipsisTitle(cell.column) ? cellTitle(cell) : undefined,
      style: [getTableColumnPinStyles(cell.column), extraStyle as StyleValue] as StyleValue,
      class: cn(
        props.cellClassName(cell.column),
        getTableColumnAlignClassName(cell.column),
        extraClass as ClassValue,
      ),
    }
  }),
)
</script>

<template>
  <TableRow
    v-bind="rowAttrs"
    :data-state="rowState"
    :data-pinned="rowPinned"
    :class="rowClass"
    :style="rowStyle"
  >
    <TableCell
      v-for="entry in cellEntries"
      :key="entry.cell.id"
      v-bind="entry.attrs"
      :ellipsis="entry.ellipsis"
      :title="entry.title"
      :style="entry.style"
      :class="entry.class"
    >
      <FlexRender :cell="entry.cell" />
    </TableCell>
  </TableRow>
</template>
