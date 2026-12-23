<script setup lang="ts">
import { Listbox } from '@fex-design/vue/ui/listbox'

const options = Array.from({ length: 1000 }, (_, index) => ({
  value: index,
  label: `项目 ${index + 1}`,
}))
</script>

<template>
  <div class="grid w-full max-w-md gap-3">
    <Listbox :options="options" :virtual="{ itemHeight: 32, overscan: 4 }" />
  </div>
</template>
