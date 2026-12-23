<script setup lang="ts">
import { ref } from 'vue'
import {
  DatePickerRoot,
  DatePickerTrigger,
  DatePickerContent,
  DatePickerPanel,
  DatePickerFooter,
} from '@fex-design/vue/primitive/date-picker'
defineOptions({ name: 'DatePickerContainerExample' })
const open = ref(true)
</script>
<template>
  <div
    class="flex flex-col items-start gap-2 data-[open=false]:[&_[data-slot=date-picker-content]]:hidden"
    :data-open="open ? 'true' : 'false'"
  >
    <DatePickerRoot :popover="false" :open="open" @open-change="open = $event">
      <DatePickerTrigger />
      <DatePickerContent>
        <DatePickerPanel />
        <DatePickerFooter />
      </DatePickerContent>
    </DatePickerRoot>
  </div>
</template>
