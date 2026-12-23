<script setup lang="ts">
import { listboxItemIndicatorClassName } from '@fex-design/components-styles/listbox'
import { CheckIcon } from '@fex-design/vue/icons/check'
import { CheckboxControl, CheckboxIndicator, CheckboxRoot } from '@fex-design/vue/primitive/checkbox'
import { cn } from '@fex-design/utils'
import { computed, useAttrs } from 'vue'
import { useListItemContext, useListboxContext } from './context'

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
const context = useListboxContext('ListboxItemIndicator')
const item = useListItemContext('ListboxItemIndicator')
const indicatorClass = computed(() => cn(listboxItemIndicatorClassName, attrs.class as string | undefined))
const checkboxClass = computed(() => cn('shrink-0', attrs.class as string | undefined))

function handleControlChange() {
  context.selectItem(item.value)
}
</script>

<template>
  <CheckboxRoot
    v-if="context.checkable"
    data-slot="listbox-item-indicator"
    :class="checkboxClass"
    :disabled="item.disabled"
    @click.stop
  >
    <CheckboxControl :tabindex="-1" :checked="item.selected" @change="handleControlChange" />
    <CheckboxIndicator />
  </CheckboxRoot>
  <span
    v-else
    v-bind="attrs"
    aria-hidden="true"
    data-slot="listbox-item-indicator"
    :class="indicatorClass"
  >
    <slot><CheckIcon /></slot>
  </span>
</template>
