<script setup lang="ts">
import {
  TableColumnResizeHandle,
  TableHead,
  getTableColumnAlignClassName,
  getTableColumnEllipsis,
  getTableColumnEllipsisTitle,
  getTableHeaderPinStyles,
} from '@fex-design/vue/primitive/table'
import { FlexRender } from '@tanstack/vue-table'
import type { Table } from '@tanstack/vue-table'
import { cn } from '@fex-design/utils'
import { computed, type ClassValue, type HTMLAttributes, type StyleValue } from 'vue'
import { headerTitle } from './table-render-helpers'
import type { TableClassNames, TableStyles } from './table-types'

defineOptions({ name: 'TableRenderHeadCell' })

const props = defineProps<{
  table: Table<any, any>
  header: any
  headerClassName: (header: any) => string | undefined
  onHeaderCell?: ((header: any) => HTMLAttributes | undefined) | undefined
  classNames?: TableClassNames | undefined
  styles?: TableStyles | undefined
}>()

const headerExtra = computed(() => props.onHeaderCell?.(props.header))
const headerSpan = computed(() => {
  const span = props.header.column.columnDef.meta?.span
  return span && typeof span === 'object'
    ? (span as { colSpan?: number; rowSpan?: number; hidden?: boolean })
    : undefined
})
const ellipsis = computed(() => getTableColumnEllipsis(props.header.column))
const title = computed(() =>
  ellipsis.value && getTableColumnEllipsisTitle(props.header.column)
    ? headerTitle(props.header)
    : undefined,
)

function extraAttrs(): Record<string, unknown> {
  const { class: _class, style: _style, ...rest } = headerExtra.value ?? {}
  return rest as Record<string, unknown>
}

const headClass = computed(() =>
  cn(
    props.headerClassName(props.header),
    getTableColumnAlignClassName(props.header.column),
    props.classNames?.head,
    headerExtra.value?.class as ClassValue,
  ),
)
const headStyle = computed<StyleValue>(() => {
  const extraStyle = headerExtra.value?.style
  return [
    getTableHeaderPinStyles(props.header),
    props.styles?.head,
    extraStyle as StyleValue,
  ]
})
</script>

<template>
  <TableHead
    v-bind="extraAttrs()"
    :colspan="headerSpan?.colSpan ?? props.header.colSpan"
    :rowspan="headerSpan?.rowSpan"
    :ellipsis="ellipsis"
    :title="title"
    :class="headClass"
    :style="headStyle"
  >
    <template v-if="!props.header.isPlaceholder">
      <FlexRender :header="props.header" />
      <TableColumnResizeHandle
        :header="props.header"
        :class="props.classNames?.resizeHandle"
        :style="props.styles?.resizeHandle"
      />
    </template>
  </TableHead>
</template>
