<script setup lang="ts">
import { cn } from '@fex-design/utils'
import { computed, defineComponent, useAttrs } from 'vue'
import { analyzeTimeFormat } from '@fex-design/core/date/utils'
import type { TimeValue, TimePickerChangeDetails } from '@fex-design/core/time-picker/types'
import {
  TimePickerRoot,
  TimePickerTrigger,
  TimePickerPortal,
  TimePickerContent,
  TimePickerPanel,
  TimePickerHourColumn,
  TimePickerMinuteColumn,
  TimePickerSecondColumn,
  TimePickerPeriodColumn,
} from '@fex-design/vue/primitive/time-picker'
import type { TimePickerProps } from './time-picker.types'
defineOptions({ name: 'TimePicker', inheritAttrs: false })
const props = withDefaults(defineProps<TimePickerProps>(), { open: undefined, allowClear: true,
    popover: true
})
const emit = defineEmits<{
  'update:value': [value: TimeValue | null]
  change: [value: TimeValue | null, details: TimePickerChangeDetails]
  'update:open': [open: boolean]
  openChange: [open: boolean]
}>()
const attrs = useAttrs()
// Without the component's own Popover, render the content in place instead of teleporting it.
const InlineHost = defineComponent({
  name: 'TimePickerInlineHost',
  setup(_, { slots }) {
    return () => slots.default?.()
  },
})
const columns = computed(
  () =>
    analyzeTimeFormat(
      props.format ?? (props.use12Hours ? 'hh:mm:ss A' : 'HH:mm:ss'),
      props.use12Hours,
    ).columns,
)
function change(value: TimeValue | null, details: TimePickerChangeDetails) {
  emit('update:value', value)
  emit('change', value, details)
}
function openChange(open: boolean) {
  emit('update:open', open)
  emit('openChange', open)
}
</script>
<template>
  <TimePickerRoot
    :popover="popover"
    :popover-props="popoverProps"
    :value="value"
    :default-value="defaultValue"
    :format="format"
    :use12-hours="use12Hours"
    :disabled="disabled"
    :read-only="readOnly"
    :disabled-time="disabledTime"
    :open="open"
    :default-open="defaultOpen"
    @change="change"
    @open-change="openChange"
  >
    <TimePickerTrigger
      v-bind="attrs"
      :class="cn(classNames?.root, attrs.class as string | undefined)"
      :style="[styles?.root, attrs.style as import('vue').StyleValue]"
      :size="size"
      :variant="variant"
      :input-props="{
        ...inputProps,
        class: cn(classNames?.input, inputProps?.class as string | undefined),
        style: [styles?.input, inputProps?.style],
      }"
      :allow-clear="allowClear"
      :placeholder="placeholder"
      :invalid="invalid"
    >
      <template v-if="$slots.trigger" #default="binding"
        ><slot name="trigger" v-bind="binding"
      /></template>
      <template v-if="$slots.prefix" #prefix><slot name="prefix" /></template>
      <template v-if="$slots.suffix" #suffix><slot name="suffix" /></template>
    </TimePickerTrigger>
    <component :is="popover === false ? InlineHost : TimePickerPortal"
      ><TimePickerContent
        v-bind="contentProps"
        :class="cn(classNames?.popup, contentProps?.class as string | undefined)"
        :style="[styles?.popup, contentProps?.style]"
      >
        <slot v-if="$slots.panel" name="panel" />
        <TimePickerPanel
          v-else
          v-bind="panelProps"
          :class="cn(classNames?.panel, panelProps?.class as string | undefined)"
          :style="[styles?.panel, panelProps?.style]"
          ><template v-for="column in columns" :key="column.unit">
            <TimePickerHourColumn
              :class="classNames?.column"
              :style="styles?.column"
              :item-class-name="classNames?.item"
              :item-style="styles?.item"
              :selected-item-class-name="classNames?.selectedItem"
              :selected-item-style="styles?.selectedItem"
              v-if="column.unit === 'hour'"
              :step="step?.hour"
              v-bind="hourColumnProps"
            />
            <TimePickerMinuteColumn
              :class="classNames?.column"
              :style="styles?.column"
              :item-class-name="classNames?.item"
              :item-style="styles?.item"
              :selected-item-class-name="classNames?.selectedItem"
              :selected-item-style="styles?.selectedItem"
              v-else-if="column.unit === 'minute'"
              :step="step?.minute"
              v-bind="minuteColumnProps"
            />
            <TimePickerSecondColumn
              :class="classNames?.column"
              :style="styles?.column"
              :item-class-name="classNames?.item"
              :item-style="styles?.item"
              :selected-item-class-name="classNames?.selectedItem"
              :selected-item-style="styles?.selectedItem"
              v-else-if="column.unit === 'second'"
              :step="step?.second"
              v-bind="secondColumnProps"
            />
            <TimePickerPeriodColumn
              :class="classNames?.column"
              :style="styles?.column"
              :item-class-name="classNames?.item"
              :item-style="styles?.item"
              :selected-item-class-name="classNames?.selectedItem"
              :selected-item-style="styles?.selectedItem"
              v-else
              v-bind="periodColumnProps"
            /> </template
        ></TimePickerPanel>
        <slot name="footer" /> </TimePickerContent
    ></component>
  </TimePickerRoot>
</template>
