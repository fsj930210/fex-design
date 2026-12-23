<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'
import { Input } from '@fex-design/vue/ui/input'
import type { EditorProps } from './_editing-types'

const props = defineProps<EditorProps>()
const control = useTemplateRef<{ focus: () => void }>('control')

onMounted(() => {
  control.value?.focus()
})

function handleBlur(event: Event) {
  props.commit((event.target as HTMLInputElement).value)
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') (event.currentTarget as HTMLInputElement).blur()
  if (event.key === 'Escape') props.cancel()
}
</script>

<template>
  <Input
    ref="control"
    :default-value="String(props.value ?? '')"
    aria-label="Edit name"
    @blur="handleBlur"
    @keydown="handleKeydown"
  />
</template>
