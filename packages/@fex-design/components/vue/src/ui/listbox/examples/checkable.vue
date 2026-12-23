<script setup lang="ts">
import { Listbox } from '@fex-design/vue/ui/listbox'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'angular', label: 'Angular' },
  { value: 'qwik', label: 'Qwik' },
  { value: 'preact', label: 'Preact' },
  { value: 'lit', label: 'Lit' },
]
</script>

<template>
  <div class="grid w-full max-w-md gap-3">
    <Listbox :options="options" checkable :default-value="['react', 'vue']" />
  </div>
</template>
