<script setup lang="ts">
import { Select } from '@fex-design/vue/ui/select'
import type { EditorProps } from './_editing-types'

const props = defineProps<EditorProps>()

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'invited', label: 'Invited' },
]

function handleChange(next: unknown) {
  props.commit(String(next ?? ''))
}

function handleOpenChange(open: boolean) {
  if (!open) props.cancel()
}
</script>

<template>
  <Select
    class="w-full"
    :options="statusOptions"
    :value="String(props.value ?? '')"
    :popover-props="{ defaultOpen: true, onOpenChange: handleOpenChange }"
    @change="handleChange"
  />
</template>
