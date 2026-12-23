<script setup lang="ts">
import { listboxGroupClassName } from '@fex-design/components-styles/listbox'
import { cn } from '@fex-design/utils'
import { useAttrs } from 'vue'
import { useListboxContext } from './context'

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
const context = useListboxContext('ListboxGroup')
</script>

<template>
  <div
    v-bind="attrs"
    role="group"
    data-slot="listbox-group"
    :data-orientation="context.orientation"
    :class="cn(listboxGroupClassName, attrs.class as string | undefined)"
  >
    <slot />
  </div>
</template>
