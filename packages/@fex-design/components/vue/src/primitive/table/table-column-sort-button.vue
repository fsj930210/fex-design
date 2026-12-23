<script setup lang="ts" generic="TFeatures extends TableFeatures">
import type { Column, TableFeatures } from '@tanstack/vue-table'
import { ArrowDownIcon } from '@fex-design/vue/icons/arrow-down'
import { ArrowUpIcon } from '@fex-design/vue/icons/arrow-up'
import { ChevronsUpDownIcon } from '@fex-design/vue/icons/chevrons-up-down'
import { cn } from '@fex-design/utils'
import { computed, useAttrs, type ClassValue, type StyleValue } from 'vue'
import { Button } from '../button'
import { RenderValue } from './helpers/render-value'
import type { TableColumnSortButtonProps, TableSortDirection, TableSortState } from './table-column-controls.types'

defineOptions({ name: 'TableColumnSortButton', inheritAttrs: false })

const props = defineProps<{
  column: Column<TFeatures, any>
  icon?: TableColumnSortButtonProps<TFeatures>['icon']
}>()

const attrs = useAttrs()
const api = () => props.column as unknown as Record<string, any>
const canSort = computed(() => Boolean(api().getCanSort()))
const sorted = computed<false | TableSortDirection>(() => (api().getIsSorted?.() ?? false) as false | TableSortDirection)
const state = computed<TableSortState>(() => ({ sorted: sorted.value || 'none' }))
const label = computed(() =>
  sorted.value === 'asc'
    ? 'Sorted ascending'
    : sorted.value === 'desc'
      ? 'Sorted descending'
      : 'Sort column',
)
const iconComponent = computed(() =>
  sorted.value === 'asc' ? ArrowUpIcon : sorted.value === 'desc' ? ArrowDownIcon : ChevronsUpDownIcon,
)
const iconNode = computed(() =>
  typeof props.icon === 'function' ? props.icon(state.value) : props.icon?.[state.value.sorted],
)
const buttonClass = computed(() =>
  cn(
    'inline-grid size-7 place-items-center rounded hover:bg-muted-background',
    attrs.class as ClassValue,
  ),
)
const buttonStyle = computed(() => attrs.style as StyleValue)

function handleClick(event: MouseEvent) {
  api().getToggleSortingHandler?.()?.(event)
}
</script>

<template>
  <!-- No `aria-pressed`: sorting is tri-state, not a toggle. State is carried by the icon
      and by `aria-label` ("Sorted ascending" / "Sorted descending"). -->
  <Button
    v-if="canSort"
    type="button"
    :aria-label="label"
    variant="text"
    :class="buttonClass"
    :style="buttonStyle"
    @click="handleClick"
  >
    <RenderValue v-if="iconNode != null" :value="iconNode" />
    <component :is="iconComponent" v-else class="size-4" aria-hidden="true" />
  </Button>
</template>
