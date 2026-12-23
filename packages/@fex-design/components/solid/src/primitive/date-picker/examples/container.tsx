import { createSignal } from 'solid-js'
import {
  DatePickerRoot,
  DatePickerTrigger,
  DatePickerContent,
  DatePickerPanel,
  DatePickerFooter,
} from '@fex-design/solid/primitive/date-picker'
export function DatePickerContainerExample() {
  const [open, setOpen] = createSignal(true)
  return (
    <div
      class="flex flex-col items-start gap-2 data-[open=false]:[&_[data-slot=date-picker-content]]:hidden"
      data-open={open() ? 'true' : 'false'}
    >
      <DatePickerRoot popover={false} open={open()} onOpenChange={setOpen}>
        <DatePickerTrigger />
        <DatePickerContent>
          <DatePickerPanel />
          <DatePickerFooter />
        </DatePickerContent>
      </DatePickerRoot>
    </div>
  )
}
