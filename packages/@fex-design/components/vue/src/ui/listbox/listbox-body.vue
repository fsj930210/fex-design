<script setup lang="ts" generic="TItem extends Record<string, unknown>">
import { computed } from 'vue'
import {
  normalizeListboxOptions,
  type ListboxFieldNames,
  type ListboxGroupInput,
  type NormalizedListboxOption,
} from '@fex-design/core/selection/normalize-options'
import type { ListboxVirtualOptions } from '@fex-design/core/selection/listbox-types'
import {
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxList,
  useListboxContext,
} from '@fex-design/vue/primitive/listbox'
import { CheckIcon } from '@fex-design/vue/icons/check'
import type { ListboxClassNames, ListboxOptionState, ListboxStyles } from './types'

const props = withDefaults(
  defineProps<{
    options: readonly (TItem | ListboxGroupInput<TItem>)[]
    fieldNames: ListboxFieldNames<TItem>
    virtual?: ListboxVirtualOptions | undefined
    /** checkable 时是否渲染内置全选行；默认 true。 */
    showSelectAll?: boolean | undefined
    classNames?: ListboxClassNames | undefined
    styles?: ListboxStyles | undefined
    indicator?: boolean | undefined
  }>(),
  { showSelectAll: true },
)

defineSlots<{
  label?: (props: { item: TItem; state: ListboxOptionState }) => unknown
  indicator?: (props: { item: TItem; state: ListboxOptionState }) => unknown
}>()

const context = useListboxContext('Listbox')
const snapshot = computed(() => context.getSnapshot())
const groups = computed(() => normalizeListboxOptions(props.options, props.fieldNames))

function stateOf(option: NormalizedListboxOption<TItem>): ListboxOptionState {
  return {
    selected: snapshot.value.values.includes(option.value),
    disabled: option.disabled || context.disabled,
  }
}
</script>

<template>
  <ListboxList
    :groups="groups"
    :virtual="props.virtual"
    :show-select-all="props.showSelectAll"
    :item-class="props.classNames?.item"
    :item-style="props.styles?.item"
    :group-class="props.classNames?.group"
    :group-style="props.styles?.group"
    :group-label-class="props.classNames?.groupLabel"
    :group-label-style="props.styles?.groupLabel"
  >
    <template #item="{ option }">
      <!-- 勾选模式下 checkbox 在前（与全选行一致），普通选中模式对勾标记在行尾 -->
      <ListboxItemIndicator
        v-if="context.checkable && props.indicator !== false"
        :class="props.classNames?.itemIndicator"
        :style="props.styles?.itemIndicator"
      >
        <slot name="indicator" :item="option.data as TItem" :state="stateOf(option)">
          <CheckIcon />
        </slot>
      </ListboxItemIndicator>
      <ListboxItemLabel :class="props.classNames?.itemLabel" :style="props.styles?.itemLabel">
        <slot name="label" :item="option.data as TItem" :state="stateOf(option)">
          {{ option.label }}
        </slot>
      </ListboxItemLabel>
      <ListboxItemIndicator
        v-if="!context.checkable && props.indicator !== false"
        :class="props.classNames?.itemIndicator"
        :style="props.styles?.itemIndicator"
      >
        <slot name="indicator" :item="option.data as TItem" :state="stateOf(option)">
          <CheckIcon />
        </slot>
      </ListboxItemIndicator>
    </template>
  </ListboxList>
</template>
