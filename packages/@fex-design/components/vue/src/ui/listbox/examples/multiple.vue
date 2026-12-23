<script setup lang="ts">
import { Listbox } from '@fex-design/vue/ui/listbox'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
]
</script>

<template>
  <div class="grid w-full max-w-md gap-3">
    <Listbox selectable :options="options" multiple :default-value="['react', 'solid']" />
  </div>
</template>
