<script setup lang="ts">
import { sortableHandleClassName } from '@fex-design/components-styles/sortable'
import type { ButtonColor, ButtonVariant } from '@fex-design/core/button/types'
import { Button } from '@fex-design/vue/primitive/button'
import { cn } from '@fex-design/utils'
import { computed, mergeProps, useAttrs } from 'vue'

defineOptions({ name: 'SortableHandle', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant | undefined
    color?: ButtonColor | undefined
    type?: 'button' | 'submit' | 'reset' | undefined
    class?: string | undefined
  }>(),
  { variant: 'text', type: 'button' },
)

const attrs = useAttrs()

// color 未传时不写入 props，避免把 undefined 显式抛给 Button。
const buttonProps = computed(() => ({
  variant: props.variant,
  type: props.type,
  ...(props.color === undefined ? {} : { color: props.color }),
  'data-slot': 'sortable-handle',
  'data-sortable-handle': '',
  class: cn(sortableHandleClassName, props.class),
}))
const binding = computed(() => mergeProps(attrs, buttonProps.value))
</script>

<template>
  <Button v-bind="binding">
    <slot />
  </Button>
</template>
