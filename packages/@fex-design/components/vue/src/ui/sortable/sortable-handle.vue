<script setup lang="ts">
import { GripVerticalIcon } from '@fex-design/vue/icons/grip-vertical'
import { SortableHandle as PrimitiveSortableHandle } from '@fex-design/vue/primitive/sortable'
import { cn } from '@fex-design/utils'
import { computed, inject, mergeProps, useAttrs } from 'vue'
import { sortableUiContextKey } from './sortable-context'

defineOptions({ name: 'SortableHandle', inheritAttrs: false })

// 位置完全由调用方决定：把它放进 item 插槽的任意位置即可。
const context = inject(sortableUiContextKey, null)
const attrs = useAttrs()

const binding = computed(() => {
  const { class: attrClass, style: attrStyle, ...rest } = attrs

  return mergeProps(rest, {
    class: cn(context?.classNames.value?.handle, attrClass as string | undefined),
    style: [context?.styles.value?.handle, attrStyle],
  })
})
</script>

<template>
  <PrimitiveSortableHandle v-bind="binding">
    <slot>
      <GripVerticalIcon class="size-4" />
    </slot>
  </PrimitiveSortableHandle>
</template>
