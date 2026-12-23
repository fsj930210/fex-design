import { createSignal } from 'solid-js'
import { DatePicker } from '@fex-design/solid/ui/date-picker'

export function DatePickerContainerExample() {
  const [open, setOpen] = createSignal(true)
  return (
    <div
      class="flex flex-col items-start gap-2 data-[open=false]:[&_[data-slot=date-picker-content]]:hidden"
      data-open={open() ? 'true' : 'false'}
    >
      <DatePicker popover={false} open={open()} onOpenChange={setOpen} />
    </div>
  )
}
