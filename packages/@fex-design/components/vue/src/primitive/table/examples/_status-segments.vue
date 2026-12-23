<script setup lang="ts">
import { Button } from '@fex-design/vue/primitive/button'
import type { TablePerson } from './_table-data-core'

const props = defineProps<{
  value: TablePerson['status']
  onChange: (next: TablePerson['status']) => void
}>()

const statusOptions: { value: TablePerson['status']; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'invited', label: 'Invited' },
]
</script>

<template>
  <div role="group" aria-label="Edit status" class="inline-flex gap-1">
    <Button
      v-for="option in statusOptions"
      :key="option.value"
      :variant="option.value === props.value ? 'solid' : 'outlined'"
      class="h-7 px-2 text-xs"
      :aria-pressed="option.value === props.value"
      @click="props.onChange(option.value)"
    >
      {{ option.label }}
    </Button>
  </div>
</template>
