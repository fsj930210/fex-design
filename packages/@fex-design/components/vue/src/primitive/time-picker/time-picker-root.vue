<script setup lang="ts">
import type {
  DisabledTime,
  TimePickerChangeDetails,
  TimeValue,
  TimePickerPopoverOptions,
} from '@fex-design/core/time-picker/types'
import { computed, inject, provide, useAttrs } from 'vue'
import PopoverRoot from '../popover/popover-root.vue'
import { popoverKey } from '../popover/context'
import { timePickerContextKey } from './context'
import { useTimePicker } from './use-time-picker'

defineOptions({ name: 'TimePickerRoot', inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    value?: TimeValue | null | undefined
    defaultValue?: TimeValue | null
    popoverProps?: TimePickerPopoverOptions
    format?: string
    use12Hours?: boolean
    disabled?: boolean
    readOnly?: boolean
    disabledTime?: DisabledTime | undefined
    popover?: boolean
  }>(),
  { use12Hours: false, disabled: false, readOnly: false, popover: true },
)
const emit = defineEmits<{ change: [value: TimeValue | null, details: TimePickerChangeDetails] }>()
const attrs = useAttrs()
const { popover, popoverProps, ...options } = props
const { controller, snapshot } = useTimePicker(() => ({
  ...options,
  onChange: (value, details) => emit('change', value, details),
}))
provide(timePickerContextKey, {
  parentPopover: inject(popoverKey, null),
  controller,
  snapshot,
  use12Hours: computed(() => props.use12Hours),
  disabled: computed(() => props.disabled),
  readOnly: computed(() => props.readOnly),
  disabledTime: computed(() => props.disabledTime),
  format: computed(() => props.format ?? (props.use12Hours ? 'hh:mm:ss A' : 'HH:mm:ss')),
})
</script>

<template>
  <PopoverRoot
    v-if="popover"
    v-bind="{ ...attrs, ...popoverProps }"
    :trigger="['focus', 'click']"
    :disabled="disabled"
  >
    <slot :controller="controller" :snapshot="snapshot" />
  </PopoverRoot>
  <slot v-else :controller="controller" :snapshot="snapshot" />
</template>
