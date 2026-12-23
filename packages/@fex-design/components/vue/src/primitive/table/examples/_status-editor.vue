<script setup lang="ts">
import {
  SelectContent,
  SelectRoot,
  SelectTrigger,
} from '@fex-design/vue/primitive/select'
import type { EditorProps } from './_editing-types'

const props = defineProps<EditorProps>()

const statusLabels: Record<string, string> = {
  active: 'Active',
  paused: 'Paused',
  invited: 'Invited',
}
const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({ value, label }))

function handleChange(next: unknown) {
  props.commit(String(next ?? ''))
}

function handleOpenChange(open: boolean) {
  if (!open) props.cancel()
}
</script>

<template>
  <SelectRoot
    :options="statusOptions"
    :value="String(props.value ?? '')"
    default-open
    @change="handleChange"
    @open-change="handleOpenChange"
  >
    <SelectTrigger class="w-full" aria-label="Edit status" />
    <SelectContent />
  </SelectRoot>
</template>
