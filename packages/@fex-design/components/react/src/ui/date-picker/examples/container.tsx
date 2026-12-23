import { useState } from 'react'
import { DatePicker } from '@fex-design/react/ui/date-picker'

export function DatePickerContainerExample() {
  const [open, setOpen] = useState(true)
  return (
    <div
      className="flex flex-col items-start gap-2 data-[open=false]:[&_[data-slot=date-picker-content]]:hidden"
      data-open={open ? 'true' : 'false'}
    >
      <DatePicker popover={false} open={open} onOpenChange={setOpen} />
    </div>
  )
}
