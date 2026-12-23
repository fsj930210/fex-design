<script setup lang="ts">
import { tableEmptyClassName } from '@fex-design/components-styles/table'
import {
  TableBody,
  TableCell,
  TableFooter,
  TableRoot,
  TableRow,
  type TableRootHandle,
  type TableRootProps,
  type TableScrollOptions,
} from '@fex-design/vue/primitive/table'
import { computed, shallowRef, type VNode, type VNodeChild } from 'vue'
import { RenderValue } from '../helpers/render-value'
import TableColGroup from './_table-col-group.vue'
import { useTableRenderGeometry } from './_table-geometry'
import TableRenderHeader from './_table-render-header.vue'
import { usePinnedRowOffsets } from './_table-render-helpers'
import TableRenderRow from './_table-render-row.vue'

defineOptions({ name: 'RenderTable' })

const props = withDefaults(
  defineProps<{
    table: any
    scroll?: TableScrollOptions | undefined
    loading?: TableRootProps['loading']
    empty?: VNodeChild
    className?: string | undefined
    border?: boolean | undefined
    striped?: boolean | undefined
    density?: TableRootProps['density']
    sticky?: TableRootProps['sticky']
    hoverable?: boolean | undefined
    onScroll?: TableRootProps['onScroll']
    footerSticky?: boolean | undefined
    getHeaderProps?: ((header: any) => Record<string, any> | undefined) | undefined
    getCellProps?: ((cell: any) => Record<string, any> | undefined) | undefined
    getRowProps?: ((row: any) => Record<string, any> | undefined) | undefined
    wrapHeader?: ((header: any, node: VNode) => VNodeChild) | undefined
  }>(),
  { loading: false, border: false, striped: false, hoverable: true, footerSticky: false },
)

const {
  leafColumns,
  headerGroups,
  headerClassName,
  cellClassName,
  topRows,
  centerRows,
  bottomRows,
  bodyRows,
} = useTableRenderGeometry(() => props.table)

const topBand = shallowRef<HTMLTableSectionElement | null>(null)
const bottomBand = shallowRef<HTMLTableSectionElement | null>(null)
// 组件 ref 拿 TableRoot 暴露的 TableRootHandle，对外转发为同款句柄。
const rootHandle = shallowRef<TableRootHandle | null>(null)
defineExpose<TableRootHandle>({
  scrollTo: (options) => rootHandle.value?.scrollTo(options),
})
const topOffsets = usePinnedRowOffsets(topBand, () => topRows.value.length)
const bottomOffsets = usePinnedRowOffsets(bottomBand, () => bottomRows.value.length)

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

const pinTop = computed(() => ({ offsets: topOffsets.value, position: 'top' as const }))
const pinBottom = computed(() => ({ offsets: bottomOffsets.value, position: 'bottom' as const }))
</script>

<template>
  <TableRoot
    ref="rootHandle"
    :container-class-name="props.className"
    :scroll="props.scroll"
    :loading="props.loading"
    :border="props.border"
    :striped="props.striped"
    :density="props.density"
    :sticky="props.sticky"
    :hoverable="props.hoverable"
    :on-scroll="props.onScroll"
  >
    <TableColGroup :columns="leafColumns" />
    <TableRenderHeader
      :header-groups="headerGroups"
      :header-class-name="headerClassName"
      :get-header-props="props.getHeaderProps"
      :wrap-header="props.wrapHeader"
    />
    <TableBody v-if="topRows.length > 0" :ref="setTopBand">
      <TableRenderRow
        v-for="(row, index) in topRows"
        :key="row.id"
        :table="props.table"
        :row="row"
        :index="index"
        :rows-length="topRows.length"
        :pin="pinTop"
        :get-row-props="props.getRowProps"
        :get-cell-props="props.getCellProps"
        :cell-class-name="cellClassName"
      />
    </TableBody>
    <TableBody>
      <TableRow v-if="bodyRows.length === 0 && (props.empty !== undefined || Boolean($slots.empty))">
        <TableCell :colspan="leafColumns.length">
          <div :class="tableEmptyClassName">
            <slot name="empty"><RenderValue :value="props.empty" /></slot>
          </div>
        </TableCell>
      </TableRow>
      <template v-else>
        <TableRenderRow
          v-for="(row, index) in bodyRows"
          :key="row.id"
          :table="props.table"
          :row="row"
          :index="index"
          :rows-length="bodyRows.length"
          :get-row-props="props.getRowProps"
          :get-cell-props="props.getCellProps"
          :cell-class-name="cellClassName"
        />
      </template>
    </TableBody>
    <TableBody v-if="bottomRows.length > 0" :ref="setBottomBand">
      <TableRenderRow
        v-for="(row, index) in bottomRows"
        :key="row.id"
        :table="props.table"
        :row="row"
        :index="index"
        :rows-length="bottomRows.length"
        :pin="pinBottom"
        :get-row-props="props.getRowProps"
        :get-cell-props="props.getCellProps"
        :cell-class-name="cellClassName"
      />
    </TableBody>
    <TableFooter v-if="$slots.footer" :sticky="Boolean(props.footerSticky)">
      <slot name="footer" />
    </TableFooter>
  </TableRoot>
</template>
