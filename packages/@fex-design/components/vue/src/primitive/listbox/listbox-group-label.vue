<script setup lang="ts">
import { listboxGroupLabelClassName } from '@fex-design/components-styles/listbox'
import { cn } from '@fex-design/utils'
import { useAttrs } from 'vue'
import { useListboxContext } from './context'

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
useListboxContext('ListboxGroupLabel')
</script>

<template>
  <div
    v-bind="attrs"
    data-slot="listbox-group-label"
    :class="cn(listboxGroupLabelClassName, attrs.class as string | undefined)"
  >
    <slot />
  </div>
</template>
