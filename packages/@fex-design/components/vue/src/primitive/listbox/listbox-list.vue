<script setup lang="ts" generic="TItem extends Record<string, unknown>">
import {
  listboxGroupClassName,
  listboxGroupLabelClassName,
  listboxSelectAllClassName,
} from '@fex-design/components-styles/listbox'
import type {
  ListboxNavItem,
  ListboxVirtualOptions,
} from '@fex-design/core/selection/listbox-types'
import {
  findListboxVirtualActiveIndex,
  getListboxVirtualEntries,
} from '@fex-design/core/selection/listbox-virtual-entries'
import type {
  NormalizedListboxGroup,
  NormalizedListboxOption,
} from '@fex-design/core/selection/normalize-options'
import { cn } from '@fex-design/utils'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { computed, shallowRef, watch, type StyleValue } from 'vue'
import { useCoreStore } from '@fex-design/vue/composables/use-core-store'
import { CheckboxControl, CheckboxIndicator, CheckboxRoot } from '@fex-design/vue/primitive/checkbox'
import { useListboxContext } from './context'
import ListboxGroup from './listbox-group.vue'
import ListboxGroupLabel from './listbox-group-label.vue'
import ListboxItem from './listbox-item.vue'

const props = withDefaults(
  defineProps<{
    groups: readonly NormalizedListboxGroup<TItem>[]
    virtual?: ListboxVirtualOptions | undefined
    /** checkable 时是否渲染内置全选行；默认 true。 */
    showSelectAll?: boolean | undefined
    itemClass?: string | undefined
    itemStyle?: StyleValue | undefined
    groupClass?: string | undefined
    groupStyle?: StyleValue | undefined
    groupLabelClass?: string | undefined
    groupLabelStyle?: StyleValue | undefined
    class?: string | undefined
    style?: StyleValue | undefined
  }>(),
  { showSelectAll: true },
)
defineSlots<{
  item(props: { option: NormalizedListboxOption<TItem>; posinset: number; setsize: number }): unknown
}>()

const context = useListboxContext('ListboxList')
const navSnapshot = useCoreStore(context.nav)
const bulkSnapshot = useCoreStore(context.bulk)
const scrollElement = shallowRef<HTMLDivElement | null>(null)
const entries = computed(() => getListboxVirtualEntries(props.groups))
const optionCount = computed(
  () => entries.value.reduce((count, entry) => count + (entry.kind === 'option' ? 1 : 0), 0),
)

watch(
  entries,
  (value) => {
    const items: ListboxNavItem[] = value.flatMap((entry) =>
      entry.kind === 'option' ? [{ value: entry.option.value, disabled: entry.option.disabled }] : [],
    )
    context.nav.setNavItems(items)
  },
  { immediate: true },
)

const virtualizer = useVirtualizer(
  computed(() => ({
    count: entries.value.length,
    getScrollElement: () => scrollElement.value,
    getItemKey: (index: number) => entries.value[index]?.key ?? index,
    estimateSize: () => props.virtual?.itemHeight ?? 32,
    overscan: props.virtual?.overscan ?? 4,
    enabled: Boolean(props.virtual),
  })),
)
const virtualItems = computed(() => virtualizer.value.getVirtualItems())
const totalSize = computed(() => virtualizer.value.getTotalSize())

watch(
  () => [navSnapshot.value.interaction, navSnapshot.value.activeValue] as const,
  () => {
    if (!props.virtual || navSnapshot.value.interaction !== 'keyboard') return
    const index = findListboxVirtualActiveIndex(entries.value, navSnapshot.value.activeValue)
    if (index < 0) return
    virtualizer.value.scrollToIndex(index, { align: 'auto' })
  },
)

function optionAt(index: number) {
  const entry = entries.value[index]
  return entry?.kind === 'option' ? entry.option : undefined
}
function groupLabelAt(index: number) {
  const entry = entries.value[index]
  return entry?.kind === 'group' ? entry.label : null
}
function posinsetAt(index: number) {
  const entry = entries.value[index]
  return entry?.kind === 'option' ? entry.index + 1 : 1
}
function optionIndexAt(groupIndex: number, itemIndex: number) {
  let index = 0
  for (let g = 0; g < groupIndex; g += 1) index += props.groups[g]?.options.length ?? 0
  return index + itemIndex + 1
}

const selectAllVisible = computed(() => context.checkable && props.showSelectAll)

function handleSelectAllChange() {
  context.bulk.toggleAll()
}
</script>

<template>
  <div
    ref="scrollElement"
    data-slot="listbox-list"
    :class="cn('flex min-w-0 flex-col gap-2', context.orientation === 'horizontal' && 'flex-1 flex-row flex-wrap', props.virtual && 'max-h-72 overflow-auto', props.class)"
    :style="props.style"
  >
    <div
      v-if="selectAllVisible"
      data-slot="listbox-select-all"
      :class="cn(listboxSelectAllClassName)"
      @click.stop="bulkSnapshot.disabled ? undefined : context.bulk.toggleAll()"
    >
      <CheckboxRoot :disabled="bulkSnapshot.disabled" @click.stop>
        <CheckboxControl
          :tabindex="-1"
          :checked="bulkSnapshot.checkState === 'all'"
          :indeterminate="bulkSnapshot.checkState === 'some'"
          @change="handleSelectAllChange"
        />
        <CheckboxIndicator />
      </CheckboxRoot>
      <span>全选</span>
    </div>
    <div v-if="props.virtual" :style="{ height: `${totalSize}px`, position: 'relative' }">
      <div
        v-for="virtualItem in virtualItems"
        :key="String(virtualItem.key)"
        :data-index="virtualItem.index"
        class="absolute inset-x-0 top-0"
        :style="{ transform: `translateY(${virtualItem.start}px)` }"
      >
        <template v-if="entries[virtualItem.index]?.kind === 'group'">
          <div :class="cn(listboxGroupLabelClassName, props.groupLabelClass)" :style="props.groupLabelStyle">
            {{ groupLabelAt(virtualItem.index) }}
          </div>
        </template>
        <ListboxItem
          v-else-if="optionAt(virtualItem.index)"
          :key="`option:${String(optionAt(virtualItem.index)!.value)}`"
          :value="optionAt(virtualItem.index)!.value"
          :disabled="optionAt(virtualItem.index)!.disabled"
          :posinset="posinsetAt(virtualItem.index)"
          :setsize="optionCount"
          :class="props.itemClass"
          :style="props.itemStyle"
        >
          <slot name="item" :option="optionAt(virtualItem.index)!" :posinset="posinsetAt(virtualItem.index)" :setsize="optionCount" />
        </ListboxItem>
      </div>
    </div>
    <template v-else>
      <template v-for="(group, groupIndex) in props.groups" :key="groupIndex">
        <ListboxGroup
          v-if="group.label !== undefined"
          :class="cn(listboxGroupClassName, props.groupClass)"
          :style="props.groupStyle"
        >
          <ListboxGroupLabel :class="cn(listboxGroupLabelClassName, props.groupLabelClass)" :style="props.groupLabelStyle">
            {{ group.label }}
          </ListboxGroupLabel>
          <ListboxItem
            v-for="(option, itemIndex) in group.options"
            :key="`option:${String(option.value)}`"
            :value="option.value"
            :disabled="option.disabled"
            :posinset="optionIndexAt(groupIndex, itemIndex)"
            :setsize="optionCount"
            :class="props.itemClass"
            :style="props.itemStyle"
          >
            <slot name="item" :option="option" :posinset="optionIndexAt(groupIndex, itemIndex)" :setsize="optionCount" />
          </ListboxItem>
        </ListboxGroup>
        <template v-else>
          <ListboxItem
            v-for="(option, itemIndex) in group.options"
            :key="`option:${String(option.value)}`"
            :value="option.value"
            :disabled="option.disabled"
            :posinset="optionIndexAt(groupIndex, itemIndex)"
            :setsize="optionCount"
            :class="props.itemClass"
            :style="props.itemStyle"
          >
            <slot name="item" :option="option" :posinset="optionIndexAt(groupIndex, itemIndex)" :setsize="optionCount" />
          </ListboxItem>
        </template>
      </template>
    </template>
  </div>
</template>
