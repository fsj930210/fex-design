import type {
  DisabledTime,
  TimePickerController,
  TimePickerSnapshot,
} from '@fex-design/core/time-picker/types'

import type { PopoverContext } from '../popover/popover-context'

export const timePickerContextKey = Symbol('TimePicker')
export interface TimePickerContext {
  parentPopover: PopoverContext | undefined
  controller: TimePickerController
  snapshot: () => TimePickerSnapshot
  format: () => string
  use12Hours: () => boolean
  disabled: () => boolean
  readOnly: () => boolean
  disabledTime: () => DisabledTime | undefined
}
