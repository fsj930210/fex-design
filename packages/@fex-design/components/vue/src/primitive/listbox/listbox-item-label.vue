<script setup lang="ts">
import { listboxItemLabelClassName } from '@fex-design/components-styles/listbox'
import { cn } from '@fex-design/utils'
import { useAttrs } from 'vue'
import { useListboxContext } from './context'

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
useListboxContext('ListboxItemLabel')
</script>

<template>
  <span
    v-bind="attrs"
    data-slot="listbox-item-label"
    :class="cn(listboxItemLabelClassName, attrs.class as string | undefined)"
  >
    <slot />
  </span>
</template>
