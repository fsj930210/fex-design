<script setup lang="ts" generic="TFeatures extends TableFeatures">
import type { Column, TableFeatures } from '@tanstack/vue-table'
import { cn } from '@fex-design/utils'
import { computed, useAttrs, type ClassValue, type StyleValue, type VNodeChild } from 'vue'
import { Button } from '../button'
import DefaultFilterIcon from './default-filter-icon.vue'
import { RenderValue } from './helpers/render-value'
import { isColumnFilterActive } from './helpers/table-filter-state'

defineOptions({ name: 'TableColumnFilterTrigger', inheritAttrs: false })

const props = defineProps<{
  column: Column<TFeatures, any>
  icon?: VNodeChild
  onOpen?: (column: Column<TFeatures, any>) => void
}>()

const attrs = useAttrs()
const api = () => props.column as unknown as Record<string, any>
const canFilter = computed(() => Boolean(api().getCanFilter()))
// Empty string / empty array are "no filter" states the form controls emit when cleared, so they
// must not light the icon up (`isColumnFilterActive` owns that judgement for the panel too).
const active = computed(() => isColumnFilterActive(api().getFilterValue()))
const metaIcon = computed<VNodeChild>(() => (props.column.columnDef as any).meta?.filterIcon)
const buttonClass = computed(() =>
  cn(
    'inline-grid size-7 place-items-center rounded hover:bg-muted-background data-[active=true]:text-primary',
    attrs.class as ClassValue,
  ),
)
const buttonStyle = computed(() => attrs.style as StyleValue)

function handleClick() {
  props.onOpen?.(props.column)
}
</script>

<template>
  <Button
    v-if="canFilter"
    type="button"
    :aria-label="active ? 'Filter column (active)' : 'Filter column'"
    :data-active="active || undefined"
    variant="text"
    :class="buttonClass"
    :style="buttonStyle"
    @click="handleClick"
  >
    <RenderValue v-if="props.icon != null" :value="props.icon" />
    <RenderValue v-else-if="metaIcon != null" :value="metaIcon" />
    <DefaultFilterIcon v-else :active="active" />
  </Button>
</template>
