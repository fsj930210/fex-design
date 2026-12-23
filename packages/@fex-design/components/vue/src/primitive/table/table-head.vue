<script setup lang="ts">
import { tableHeadClassName, tableHeadEllipsisClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { computed, useAttrs, useSlots, type ClassValue } from 'vue'
import { tableAlignClassName, type TableColumnAlign } from './helpers/table-align'
import { getSlotTextTitle } from './helpers/table-slot-title'
import type { TableHeadEllipsisOptions } from './table-elements.types'

defineOptions({ name: 'TableHead', inheritAttrs: false })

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
const headClass = computed(() =>
  cn(tableHeadClassName, tableAlignClassName(props.align), attrs.class as ClassValue),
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
  <th
    v-bind="restAttrs()"
    data-slot="table-head"
    :title="resolvedTitle"
    :class="headClass"
  >
    <span v-if="truncated" :class="tableHeadEllipsisClassName"><slot /></span>
    <slot v-else />
  </th>
</template>
