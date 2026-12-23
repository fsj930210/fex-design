<script setup lang="ts">
import type { SelectOption } from '@fex-design/core/select/types'
import {
  selectOptionClassName,
  selectOptionIndicatorClassName,
  selectOptionLabelClassName,
} from '@fex-design/components-styles/select'
import { computed } from 'vue'
import { CheckIcon } from '@fex-design/vue/icons/check'
import { useSelect } from './use-select'

const props = defineProps<{
  option: SelectOption
  posinset: number
  setsize: number
}>()

const select = useSelect('SelectOptionRow')
const state = computed(() => ({
  selected: select.snapshot.value.selectedValues.includes(props.option.value),
  active: select.snapshot.value.activeValue === props.option.value,
  disabled:
    props.option.disabled === true || select.controller.selection.isDisabled(props.option.value),
}))

function choose() {
  if (!state.value.disabled) select.controller.selectValue(props.option.value)
}
</script>
<template>
  <div
    :id="`${select.listId}-${option.value}`"
    role="option"
    :aria-selected="state.selected"
    :aria-disabled="state.disabled || undefined"
    :aria-posinset="posinset"
    :aria-setsize="setsize"
    :data-selected="state.selected"
    :data-active="state.active"
    :data-disabled="state.disabled || undefined"
    :class="selectOptionClassName"
    @pointermove="select.controller.setActiveValue(option.value, 'pointer')"
    @pointerdown.prevent
    @click="choose"
  >
    <span :class="selectOptionLabelClassName"
      ><slot
        :option="option"
        :selected="state.selected"
        :active="state.active"
        :disabled="state.disabled"
        >{{ option.label }}</slot
      ></span
    ><span :class="selectOptionIndicatorClassName"><CheckIcon /></span>
  </div>
</template>
