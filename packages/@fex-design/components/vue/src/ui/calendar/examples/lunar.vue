<script setup lang="ts">
import { Calendar, CalendarCellTrigger } from '@fex-design/vue/ui/calendar'
import { calendarDemoDate, calendarDemoLunar } from '@fex-design/docs-shared/calendar-demo-data'
</script>
<template>
  <Calendar :default-view-date="calendarDemoDate"
    ><template #fullCell="{ cell }"
      ><CalendarCellTrigger :cell="cell" class="flex-col items-center"
        ><span>{{ cell.label }}</span
        ><small>{{ calendarDemoLunar(cell) }}</small></CalendarCellTrigger
      ></template
    ></Calendar
  >
</template>
