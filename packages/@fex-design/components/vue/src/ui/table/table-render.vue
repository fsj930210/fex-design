<script setup lang="ts">
import { tableEmptyClassName } from '@fex-design/components-styles/table'
import {
  TableBody,
  TableCaption,
  TableCell,
  TableColumnVirtualizer,
  TableFooter,
  TableRoot,
  TableRow,
  TableVirtualBody,
  type TableLoadingProps,
  type TableRootHandle,
  type TableScrollOptions,
  type TableStickyOptions,
} from '@fex-design/vue/primitive/table'
import type { TableDensity } from '@fex-design/core/table/density'
import type { TableFooterConfig } from './table-types'
import { RenderValue } from '../../primitive/table/helpers/render-value'
import { cn } from '@fex-design/utils'
import type { Table } from '@tanstack/vue-table'
import {
  getTableCellTreeIndentStyle,
  getTableTreeIndentPlan,
  type TableTreeIndentPlan,
  type VirtualColumnWindow,
} from '@fex-design/core/table/use-table-options'
import { computed, shallowRef, type HTMLAttributes, type VNodeChild } from 'vue'
import { partClass } from './table-render-part'
import { useTableRenderGeometry } from './table-render-geometry'
import { usePinnedRowOffsets } from './table-render-helpers'
import TableRenderHeader from './table-render-header.vue'
import TableRenderRow from './table-render-row.vue'
import type { TableClassNames, TableStyles, TableVirtualOptions } from './table-types'

defineOptions({ name: 'TableRender' })

const props = withDefaults(
  defineProps<{
    table: Table<any, any>
    scroll?: TableScrollOptions | undefined
    loading?: boolean | TableLoadingProps | undefined
    empty?: VNodeChild
    border?: boolean | undefined
    striped?: boolean | undefined
    density?: TableDensity | undefined
    sticky?: boolean | TableStickyOptions | undefined
    hoverable?: boolean | undefined
    onScroll?: ((position: { top: number; left: number; max: number }) => void) | undefined
    caption?: VNodeChild
    footer?: VNodeChild | TableFooterConfig
    footerSticky?: boolean | undefined
    virtual?: boolean | TableVirtualOptions | undefined
    onRow?: ((row: any, index: number) => HTMLAttributes | undefined) | undefined
    onHeaderRow?:
      | ((headerGroup: { headers: any[] }, index: number) => HTMLAttributes | undefined)
      | undefined
    onCell?: ((cell: any) => import('vue').TdHTMLAttributes | undefined) | undefined
    onHeaderCell?: ((header: any) => HTMLAttributes | undefined) | undefined
    contextMenu?:
      | { table: any; items?: readonly ('pin' | 'visibility' | 'autosize' | 'sort')[] | undefined }
      | undefined
    classNames?: TableClassNames | undefined
    styles?: TableStyles | undefined
  }>(),
  { border: false, striped: false, footerSticky: false },
)

function isFooterConfig(value: unknown): value is TableFooterConfig {
  return (
    typeof value === 'object' &&
    value !== null &&
    !('type' in value) &&
    'rows' in value &&
    Array.isArray((value as TableFooterConfig).rows)
  )
}

const { leafColumns, headerGroups, headerClassName, cellClassName } = useTableRenderGeometry(
  props.table,
)
// tree 缩进计划：展开列工厂写入 meta.treeIndent 锚点 + 第一个数据列；depth>0 的行自动缩进。
const indentPlan = computed<TableTreeIndentPlan | undefined>(() =>
  getTableTreeIndentPlan(leafColumns.value),
)

// 组件 ref 拿内部 TableRoot 的句柄，转发给外层 UI Table；不泄漏裸滚动视口。
const rootHandle = shallowRef<TableRootHandle | null>(null)
defineExpose<TableRootHandle>({
  scrollTo: (options) => rootHandle.value?.scrollTo(options),
})

const rowBands = computed(() => {
  const table = props.table as any
  const topRows: any[] = table.getTopRows?.() ?? []
  const centerRows: any[] = table.getCenterRows?.() ?? []
  const bottomRows: any[] = table.getBottomRows?.() ?? []
  const hasPinnedRows = topRows.length + bottomRows.length > 0
  const bodyRows: any[] = hasPinnedRows ? centerRows : table.getRowModel().rows
  return { topRows, centerRows, bottomRows, bodyRows }
})

const topBand = shallowRef<HTMLTableSectionElement | null>(null)
const bottomBand = shallowRef<HTMLTableSectionElement | null>(null)
const topOffsets = usePinnedRowOffsets(topBand, () => rowBands.value.topRows.length)
const bottomOffsets = usePinnedRowOffsets(bottomBand, () => rowBands.value.bottomRows.length)

function extractBand(element: unknown): HTMLTableSectionElement | null {
  const node =
    element instanceof HTMLElement ? element : (element as { $el?: unknown } | null)?.$el
  return node instanceof HTMLTableSectionElement ? node : null
}
function setTopBand(element: unknown) {
  topBand.value = extractBand(element)
}
function setBottomBand(element: unknown) {
  bottomBand.value = extractBand(element)
}

const rowCommon = computed(() => ({
  table: props.table,
  classNames: props.classNames,
  styles: props.styles,
  onRow: props.onRow,
  onCell: props.onCell,
  cellClassName,
  indentPlan: indentPlan.value,
}))

const footerConfig = computed(() => (isFooterConfig(props.footer) ? props.footer : null))
const footerNode = computed<VNodeChild>(() =>
  isFooterConfig(props.footer) ? undefined : (props.footer as VNodeChild),
)
const emptyRowVisible = computed(
  () => rowBands.value.bodyRows.length === 0 && Boolean(props.empty),
)

const virtualBodyProps = computed(() => {
  const options = typeof props.virtual === 'object' && props.virtual !== null ? props.virtual : undefined
  return {
    ...(options?.estimateSize !== undefined ? { estimateSize: options.estimateSize } : {}),
    ...(options?.overscan !== undefined ? { overscan: options.overscan } : {}),
  }
})
const virtualItemKey = (_index: number, row: any) => row.id

const columnVirtualOptions = computed(() => {
  const options =
    typeof props.virtual === 'object' && props.virtual !== null ? props.virtual : undefined
  const pinnedIndices = new Set<number>()
  leafColumns.value.forEach((column: any, index: number) => {
    if (column.getIsPinned?.()) pinnedIndices.add(index)
  })
  return {
    widths: leafColumns.value.map(
      (column: any) => column.getSize?.() ?? column.columnDef?.size ?? 150,
    ),
    enabled: Boolean(options?.columns),
    ...(typeof options?.columns === 'object'
      ? { overscan: options.columns.overscan }
      : {}),
    pinnedIndices,
  }
})

function visibleLeafColumns(columnWindow?: VirtualColumnWindow) {
  if (!columnWindow?.virtualized) return leafColumns.value
  return leafColumns.value.slice(columnWindow.start, columnWindow.end)
}

function headerColumnIndex(header: any) {
  return leafColumns.value.findIndex((column: any) => column.id === header.column?.id)
}

function columnWidthStyle(width: number | undefined) {
  return width === undefined ? undefined : { width: `${width}px` }
}

function columnStyle(column: any) {
  const size = column.getSize?.() ?? column.columnDef?.size
  return size ? { width: size } : undefined
}
</script>

<template>
  <TableRoot
    ref="rootHandle"
    :container-class-name="partClass('container', undefined, props.classNames)"
    :container-style="props.styles?.container"
    :class="partClass('table', undefined, props.classNames)"
    :style="props.styles?.table"
    :scroll="props.scroll"
    :loading="props.loading"
    :border="props.border"
    :striped="props.striped"
    :density="props.density"
    :sticky="props.sticky"
    :hoverable="props.hoverable"
    :on-scroll="props.onScroll"
  >
    <TableColumnVirtualizer v-bind="columnVirtualOptions" v-slot="{ columnWindow }">
    <TableCaption v-if="props.caption" :class="partClass('caption', undefined, props.classNames)" :style="props.styles?.caption">
      <RenderValue :value="props.caption" />
    </TableCaption>
    <colgroup>
      <col v-if="columnWindow?.virtualized && columnWindow.leadingWidth > 0" aria-hidden="true" :style="columnWidthStyle(columnWindow.leadingWidth)" />
      <col v-for="column in visibleLeafColumns(columnWindow)" :key="column.id" :style="columnStyle(column)" />
      <col v-if="columnWindow?.virtualized && columnWindow.trailingWidth > 0" aria-hidden="true" :style="columnWidthStyle(columnWindow.trailingWidth)" />
    </colgroup>
    <TableRenderHeader :table="props.table" :header-groups="headerGroups" :header-class-name="headerClassName" :on-header-cell="props.onHeaderCell" :on-header-row="props.onHeaderRow" :context-menu="props.contextMenu" :class-names="props.classNames" :styles="props.styles" :column-window="columnWindow" :header-column-index="headerColumnIndex" />
    <TableBody v-if="rowBands.topRows.length > 0" :ref="setTopBand" :class="partClass('body', undefined, props.classNames)" :style="props.styles?.body">
      <TableRenderRow v-for="(row, index) in rowBands.topRows" :key="row.id" v-bind="rowCommon" :row="row" :index="index" :rows-length="rowBands.topRows.length" :column-window="columnWindow" :pin="{ offsets: topOffsets, position: 'top' }" />
    </TableBody>
    <template v-if="props.virtual">
      <template v-if="emptyRowVisible">
        <TableBody :class="partClass('body', undefined, props.classNames)" :style="props.styles?.body">
          <TableRow><TableCell :colspan="columnWindow?.virtualized ? undefined : leafColumns.length">
            <div :class="partClass('empty', tableEmptyClassName, props.classNames)" :style="props.styles?.empty">
              <RenderValue :value="props.empty" />
            </div>
          </TableCell></TableRow>
        </TableBody>
      </template>
      <TableVirtualBody v-else v-bind="virtualBodyProps" :items="rowBands.bodyRows" :column-count="leafColumns.length" :get-item-key="virtualItemKey" :class="partClass('body', undefined, props.classNames)" :style="props.styles?.body">
        <template #default="{ item, index }">
          <TableRenderRow v-bind="rowCommon" :row="item" :index="index" :rows-length="rowBands.bodyRows.length" :column-window="columnWindow" />
        </template>
      </TableVirtualBody>
    </template>
    <TableBody v-else :class="partClass('body', undefined, props.classNames)" :style="props.styles?.body">
      <TableRow v-if="emptyRowVisible"><TableCell :colspan="columnWindow?.virtualized ? undefined : leafColumns.length">
        <div :class="partClass('empty', tableEmptyClassName, props.classNames)" :style="props.styles?.empty">
          <RenderValue :value="props.empty" />
        </div>
      </TableCell></TableRow>
      <template v-else>
        <TableRenderRow v-for="(row, index) in rowBands.bodyRows" :key="row.id" v-bind="rowCommon" :row="row" :index="index" :rows-length="rowBands.bodyRows.length" :column-window="columnWindow" />
      </template>
    </TableBody>
    <TableBody v-if="rowBands.bottomRows.length > 0" :ref="setBottomBand" :class="partClass('body', undefined, props.classNames)" :style="props.styles?.body">
      <TableRenderRow v-for="(row, index) in rowBands.bottomRows" :key="row.id" v-bind="rowCommon" :row="row" :index="index" :rows-length="rowBands.bottomRows.length" :column-window="columnWindow" :pin="{ offsets: bottomOffsets, position: 'bottom' }" />
    </TableBody>
    <TableFooter v-if="props.footer" :sticky="Boolean(props.footerSticky)" :class="partClass('footer', undefined, props.classNames)" :style="props.styles?.footer">
      <template v-if="footerConfig">
        <TableRow v-for="(cells, rowIndex) in footerConfig.rows" :key="rowIndex" :class="footerConfig.className" :style="footerConfig.style">
          <TableCell v-for="(cell, cellIndex) in cells" :key="cellIndex" :colspan="cell.colSpan" :class="cn(cell.align === 'end' ? 'text-end font-semibold' : cell.align === 'center' ? 'text-center' : undefined, cell.className)" :style="cell.style">
            <RenderValue :value="cell.content" />
          </TableCell>
        </TableRow>
      </template>
      <RenderValue v-else :value="footerNode" />
    </TableFooter>
    </TableColumnVirtualizer>
  </TableRoot>
</template>
