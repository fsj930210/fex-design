<script setup lang="ts">
import { tableCellClassName, tableCellEllipsisClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { computed, useAttrs, useSlots, type ClassValue } from 'vue'
import { tableAlignClassName, type TableColumnAlign } from './helpers/table-align'
import { getSlotTextTitle } from './helpers/table-slot-title'
import type { TableHeadEllipsisOptions } from './table-elements.types'

defineOptions({ name: 'TableCell', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    ellipsis?: boolean | TableHeadEllipsisOptions
    align?: TableColumnAlign | undefined
  }>(),
  { ellipsis: false },
)

const attrs = useAttrs()
const slots = useSlots()

const truncated = computed(() => Boolean(props.ellipsis))
const cellClass = computed(() =>
  cn(
    tableCellClassName,
    props.align && tableAlignClassName(props.align),
    attrs.class as ClassValue,
  ),
)
const withTitle = computed(() =>
  typeof props.ellipsis === 'object' && props.ellipsis !== null
    ? props.ellipsis.title !== false
    : true,
)
const resolvedTitle = computed(() => {
  const explicit = attrs.title as string | undefined
  if (explicit !== undefined) return explicit
  if (!truncated.value || !withTitle.value) return undefined
  return getSlotTextTitle(slots)
})

function restAttrs(): Record<string, unknown> {
  const { class: _class, title: _title, ...rest } = attrs
  return rest
}
</script>

<template>
  <td
    v-bind="restAttrs()"
    data-slot="table-cell"
    :title="resolvedTitle"
    :class="cellClass"
  >
    <!-- 截断放在内层块上，单元格本身保持 `overflow: visible`：pinned 单元格的边缘阴影是挂在
        `after` 上的出界带，`overflow: hidden` 会把它裁掉。 -->
    <span v-if="truncated" :class="tableCellEllipsisClassName"><slot /></span>
    <slot v-else />
  </td>
</template>
