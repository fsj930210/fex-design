<script setup lang="ts">
import { InputControl, InputRoot } from '@fex-design/vue/primitive/input'
import { onMounted, useTemplateRef } from 'vue'
import type { EditorProps } from './_editing-types'

const props = defineProps<EditorProps>()
const control = useTemplateRef<any>('control')

onMounted(() => {
  control.value?.focus?.()
})

function handleBlur(event: FocusEvent) {
  props.commit((event.target as HTMLInputElement).value)
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') (event.currentTarget as HTMLInputElement).blur()
  if (event.key === 'Escape') props.cancel()
}
</script>

<template>
  <InputRoot :default-value="String(props.value ?? '')">
    <InputControl
      ref="control"
      autofocus
      aria-label="Edit name"
      @blur="handleBlur"
      @keydown="handleKeydown"
    />
  </InputRoot>
</template>
