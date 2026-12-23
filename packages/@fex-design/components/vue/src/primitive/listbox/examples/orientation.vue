<script setup lang="ts">
import {
  ListboxItem,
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
  <div class="grid w-full max-w-2xl gap-3">
    <ListboxRoot orientation="horizontal">
      <ListboxItem v-for="option in options" :key="option.value" :value="option.value">
        <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
      </ListboxItem>
    </ListboxRoot>
  </div>
</template>
