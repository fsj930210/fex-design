<script setup lang="ts">
import {
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxRoot,
} from '@fex-design/vue/primitive/listbox'

const groups = [
  {
    label: '主流框架',
    items: [
      { value: 'react', label: 'React' },
      { value: 'vue', label: 'Vue' },
    ],
  },
  {
    label: '轻量方案',
    items: [
      { value: 'solid', label: 'Solid' },
      { value: 'svelte', label: 'Svelte' },
    ],
  },
]
</script>

<template>
  <div class="grid w-full max-w-md gap-3">
    <ListboxRoot>
      <ListboxGroup v-for="group in groups" :key="group.label">
        <ListboxGroupLabel>{{ group.label }}</ListboxGroupLabel>
        <ListboxItem v-for="option in group.items" :key="option.value" :value="option.value">
          <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      </ListboxGroup>
    </ListboxRoot>
  </div>
</template>
