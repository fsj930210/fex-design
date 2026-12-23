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
  <div class="grid w-full max-w-md gap-3">
    <ListboxRoot>
      <ListboxItem v-for="option in options" :key="option.value" :value="option.value">
        <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
      </ListboxItem>
    </ListboxRoot>
  </div>
</template>
