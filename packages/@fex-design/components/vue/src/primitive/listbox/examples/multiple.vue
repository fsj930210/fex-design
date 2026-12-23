<script setup lang="ts">
import {
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxRoot,
} from '@fex-design/vue/primitive/listbox'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
]
</script>

<template>
  <div class="grid w-full max-w-md gap-3">
    <ListboxRoot selectable multiple :default-value="['react', 'solid']">
      <ListboxItem v-for="option in options" :key="option.value" :value="option.value">
        <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
        <ListboxItemIndicator />
      </ListboxItem>
    </ListboxRoot>
  </div>
</template>
