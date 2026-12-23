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
  <div class="grid w-full max-w-2xl gap-6 md:grid-cols-2">
    <section class="grid min-w-0 gap-2">
      <h3>中性默认</h3>
      <ListboxRoot>
        <ListboxItem v-for="option in options" :key="option.value" :value="option.value">
          <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      </ListboxRoot>
    </section>
    <section class="grid min-w-0 gap-2">
      <h3>card 卡片外观</h3>
      <ListboxRoot variant="card">
        <ListboxItem v-for="option in options" :key="option.value" :value="option.value">
          <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      </ListboxRoot>
    </section>
  </div>
</template>
