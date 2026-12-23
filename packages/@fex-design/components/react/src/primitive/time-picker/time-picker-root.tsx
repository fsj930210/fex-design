import type { DisabledTime, TimePickerControllerOptions } from '@fex-design/core/time-picker/types'
import { use, type ReactNode } from 'react'
import { PopoverRoot, type PopoverRootProps } from '../popover'
import { PopoverContext } from '../popover/popover-context'
import { TimePickerContext } from './time-picker-context'
import { useTimePicker } from './use-time-picker'

export interface TimePickerRootProps
  extends Omit<PopoverRootProps, 'defaultOpen' | 'onOpenChange'>, TimePickerControllerOptions {
  popover?: boolean | undefined
  popoverProps?: import('@fex-design/core/time-picker/types').TimePickerPopoverOptions | undefined
  format?: string | undefined
  use12Hours?: boolean | undefined
  disabled?: boolean | undefined
  readOnly?: boolean | undefined
  disabledTime?: DisabledTime | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: PopoverRootProps['onOpenChange'] | undefined
  children?: ReactNode | undefined
}

export function TimePickerRoot({
  value,
  defaultValue,
  onChange,
  popover = true,
  popoverProps,
  format,
  use12Hours = false,
  disabled = false,
  readOnly = false,
  disabledTime,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: TimePickerRootProps) {
  const timePicker = useTimePicker({
    value,
    defaultValue,
    onChange,
    format,
    use12Hours,
    disabled,
    readOnly,
    disabledTime,
  })
  const resolvedFormat = format ?? (use12Hours ? 'hh:mm:ss A' : 'HH:mm:ss')
  const parentPopover = use(PopoverContext)
  const content = (
    <TimePickerContext
      value={{
        parentPopover,
        ...timePicker,
        format: resolvedFormat,
        use12Hours,
        disabled,
        readOnly,
        disabledTime,
      }}
    >
      {children}
    </TimePickerContext>
  )
  return popover ? (
    <PopoverRoot
      {...props}
      {...popoverProps}
      disabled={disabled}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      trigger={['focus', 'click']}
    >
      {content}
    </PopoverRoot>
  ) : (
    content
  )
}
