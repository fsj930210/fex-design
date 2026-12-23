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
      <h3>LTR</h3>
      <ListboxRoot dir="ltr">
        <ListboxItem v-for="option in options" :key="option.value" :value="option.value">
          <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      </ListboxRoot>
    </section>
    <section class="grid min-w-0 gap-2">
      <h3>RTL</h3>
      <ListboxRoot dir="rtl">
        <ListboxItem v-for="option in options" :key="option.value" :value="option.value">
          <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      </ListboxRoot>
    </section>
  </div>
</template>
