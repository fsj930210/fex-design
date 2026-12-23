<script setup lang="ts">
import { groupSelectOptions } from '@fex-design/core/select/filter-options'
import { handleSelectKeyDown } from '@fex-design/core/select/keyboard'
import {
  findSelectVirtualActiveIndex,
  getSelectVirtualEntries,
} from '@fex-design/core/select/virtual-entries'
import type { SelectOption } from '@fex-design/core/select/types'
import {
  selectEmptyClassName,
  selectGroupLabelClassName,
  selectListClassName,
  selectLoadingClassName,
} from '@fex-design/components-styles/select'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { cn } from '@fex-design/utils'
import { computed, shallowRef, watch, type ComponentPublicInstance, type StyleValue } from 'vue'
import SelectOptionRow from './select-option-row.vue'
import { useSelect } from './use-select'

defineOptions({ inheritAttrs: false })
const props = defineProps<{
  class?: string
  style?: StyleValue
  emptyText?: string
  loadingText?: string
}>()
const select = useSelect('SelectList')
const className = computed(() => cn(selectListClassName, props.class))
const groups = computed(() => groupSelectOptions(select.visibleOptions.value))
const optionIndex = computed(
  () => new Map(select.visibleOptions.value.map((option, index) => [option.value, index])),
)
const setsize = computed(() => select.visibleOptions.value.length)
const entries = computed(() => getSelectVirtualEntries(select.visibleOptions.value))
const scrollElement = shallowRef<HTMLDivElement | null>(null)
const virtualizer = useVirtualizer(
  computed(() => ({
    count: entries.value.length,
    getScrollElement: () => scrollElement.value,
    getItemKey: (index: number) => entries.value[index]?.key ?? index,
    estimateSize: () => select.virtual.value?.itemHeight ?? 32,
    overscan: select.virtual.value?.overscan ?? 4,
    enabled: Boolean(select.virtual.value),
  })),
)
const virtualItems = computed(() => virtualizer.value.getVirtualItems())
const totalSize = computed(() => virtualizer.value.getTotalSize())
const fallbackOption: SelectOption = { value: '', label: '' }

function isGroupAt(index: number) {
  return entries.value[index]?.kind === 'group'
}
function groupLabelAt(index: number) {
  const entry = entries.value[index]
  return entry?.kind === 'group' ? entry.label : ''
}
function optionAt(index: number) {
  const entry = entries.value[index]
  return entry?.kind === 'option' ? entry.option : fallbackOption
}
function posinsetAt(index: number) {
  const entry = entries.value[index]
  return entry?.kind === 'option' ? entry.index + 1 : 1
}
function measureElement(element: Element | ComponentPublicInstance | null) {
  virtualizer.value.measureElement(element instanceof Element ? element : null)
}
function posinsetOf(option: SelectOption) {
  return (optionIndex.value.get(option.value) ?? 0) + 1
}
const activeDescendant = computed(() =>
  select.snapshot.value.activeValue !== undefined
    ? `${select.listId}-${select.snapshot.value.activeValue}`
    : undefined,
)
function keydown(event: KeyboardEvent) {
  handleSelectKeyDown(select.controller, event)
}

watch(
  () => [
    select.snapshot.value.interaction,
    select.snapshot.value.activeValue,
    select.virtual.value,
  ] as const,
  () => {
    if (!select.virtual.value || select.snapshot.value.interaction !== 'keyboard') return
    const index = findSelectVirtualActiveIndex(entries.value, select.snapshot.value.activeValue)
    if (index < 0) return
    // Keep the keyboard-active option inside the rendered window; `auto` scrolls only when needed.
    virtualizer.value.scrollToIndex(index, { align: 'auto' })
  },
)
</script>
<template>
  <div
    v-bind="$attrs"
    ref="scrollElement"
    :id="select.listId"
    role="listbox"
    tabindex="0"
    :aria-activedescendant="activeDescendant"
    :aria-multiselectable="select.multiple.value || undefined"
    :class="className"
    :style="props.style"
    @keydown="keydown"
  >
    <div v-if="select.loading.value" :class="selectLoadingClassName">
      <slot name="loading">{{ props.loadingText ?? 'Loading…' }}</slot>
    </div>
    <div v-else-if="!select.visibleOptions.value.length" :class="selectEmptyClassName">
      <slot name="empty">{{ props.emptyText ?? 'No options' }}</slot>
    </div>
    <div
      v-else-if="select.virtual.value"
      :style="{ height: `${totalSize}px`, position: 'relative' }"
    >
      <div
        v-for="virtualItem in virtualItems"
        :key="String(virtualItem.key)"
        :ref="measureElement"
        :data-index="virtualItem.index"
        class="absolute inset-x-0 top-0"
        :style="{ transform: `translateY(${virtualItem.start}px)` }"
      >
        <div
          v-if="isGroupAt(virtualItem.index)"
          role="presentation"
          :class="selectGroupLabelClassName"
        >
          {{ groupLabelAt(virtualItem.index) }}
        </div>
        <SelectOptionRow
          v-else
          :option="optionAt(virtualItem.index)"
          :posinset="posinsetAt(virtualItem.index)"
          :setsize="setsize"
        >
          <template #default="state">
            <slot
              name="option"
              :option="optionAt(virtualItem.index)"
              :selected="state.selected"
              :active="state.active"
              :disabled="state.disabled"
              >{{ optionAt(virtualItem.index).label }}</slot
            >
          </template>
        </SelectOptionRow>
      </div>
    </div>
    <template v-else v-for="group in groups" :key="group.label ?? 'ungrouped'">
      <div v-if="group.label" role="presentation" :class="selectGroupLabelClassName">
        {{ group.label }}
      </div>
      <SelectOptionRow
        v-for="option in group.options"
        :key="option.value"
        :option="option"
        :posinset="posinsetOf(option)"
        :setsize="setsize"
      >
        <template #default="state">
          <slot
            name="option"
            :option="option"
            :selected="state.selected"
            :active="state.active"
            :disabled="state.disabled"
            >{{ option.label }}</slot
          >
        </template>
      </SelectOptionRow>
    </template>
  </div>
</template>
