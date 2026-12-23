<script setup lang="ts">
import { ref } from 'vue'
import { DatePicker } from '@fex-design/vue/ui/date-picker'

defineOptions({ name: 'DatePickerContainerExample' })
const open = ref(true)
</script>
<template>
  <div
    class="flex flex-col items-start gap-2 data-[open=false]:[&_[data-slot=date-picker-content]]:hidden"
    :data-open="open ? 'true' : 'false'"
  >
    <DatePicker :popover="false" :open="open" @open-change="open = $event" />
  </div>
</template>
