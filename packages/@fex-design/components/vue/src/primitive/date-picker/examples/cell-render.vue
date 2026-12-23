<script setup lang="ts">
import {
  DatePickerRoot,
  DatePickerTrigger,
  DatePickerContent,
  DatePickerPanel,
  RangePickerRoot,
  RangePickerTrigger,
  RangePickerContent,
  RangePickerPanelGroup,
  DatePickerFooter,
} from '@fex-design/vue/primitive/date-picker'
import { createCalendarDate } from '@fex-design/core/calendar/temporal'
import { createCustomCell } from './cell-render-parts'
defineOptions({ name: 'DatePickerCellRenderExample' })
const date = createCalendarDate(2026, 10, 15)
const customCell = createCustomCell()
</script>
<template>
  <div class="flex w-full min-w-0 flex-col gap-4">
    <section class="flex w-full min-w-0 flex-col gap-2">
      <p class="text-sm font-medium">每月 15 日</p>
      <DatePickerRoot
        :default-value="date"
        :calendar-props="{
          cellRender: customCell,
          classNames: { cellContent: 'pointer-events-none' },
        }"
      >
        <DatePickerTrigger />
        <DatePickerContent>
          <DatePickerPanel />
          <DatePickerFooter></DatePickerFooter>
        </DatePickerContent>
      </DatePickerRoot>
      <RangePickerRoot
        :default-value="{ start: date, end: date.add({ days: 7 }) }"
        :calendar-props="{
          cellRender: customCell,
          classNames: { cellContent: 'pointer-events-none' },
        }"
      >
        <RangePickerTrigger />
        <RangePickerContent>
          <RangePickerPanelGroup />
          <DatePickerFooter></DatePickerFooter>
        </RangePickerContent>
      </RangePickerRoot>
    </section>
  </div>
</template>
