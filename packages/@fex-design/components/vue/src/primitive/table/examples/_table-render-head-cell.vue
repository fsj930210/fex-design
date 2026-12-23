<script setup lang="ts">
import {
  TableColumnResizeHandle,
  TableHead,
  getTableColumnAlignClassName,
  getTableColumnEllipsis,
  getTableColumnEllipsisTitle,
  getTableHeaderPinStyles,
  FlexRender,
} from '@fex-design/vue/primitive/table'
import { cn } from '@fex-design/utils'
import { computed, type ClassValue, type StyleValue } from 'vue'
import { headerTitle } from './_table-render-helpers'

defineOptions({ name: 'TableRenderHeadCell' })

const props = defineProps<{
  header: any
  headerClassName: (header: any) => string | undefined
  getHeaderProps?: ((header: any) => Record<string, any> | undefined) | undefined
}>()

const headerExtra = computed(() => props.getHeaderProps?.(props.header))
const ellipsis = computed(() => getTableColumnEllipsis(props.header.column))
const title = computed(() =>
  ellipsis.value && getTableColumnEllipsisTitle(props.header.column)
    ? headerTitle(props.header)
    : undefined,
)
const extraAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = headerExtra.value ?? {}
  return rest
})
const headClass = computed(() =>
  cn(
    props.headerClassName(props.header),
    getTableColumnAlignClassName(props.header.column),
    headerExtra.value?.class as ClassValue,
  ),
)
const headStyle = computed<StyleValue>(() => [
  getTableHeaderPinStyles(props.header),
  headerExtra.value?.style as StyleValue,
])
</script>

<template>
  <TableHead
    v-bind="extraAttrs"
    :colspan="props.header.colSpan"
    :ellipsis="ellipsis"
    :title="title"
    :class="headClass"
    :style="headStyle"
  >
    <template v-if="!props.header.isPlaceholder">
      <FlexRender :header="props.header" />
      <TableColumnResizeHandle :header="props.header" />
    </template>
  </TableHead>
</template>
