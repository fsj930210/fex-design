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
      <h3>品牌色主题</h3>
      <ListboxRoot
       
        style="
          --listbox-item-min-height: 4.5rem;
          --listbox-item-radius: 0.75rem;
          --listbox-item-background: #faf5ff;
          --listbox-item-hover-background: #f3e8ff;
        "
      >
        <ListboxItem v-for="option in options" :key="option.value" :value="option.value">
          <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      </ListboxRoot>
    </section>
  </div>
</template>
