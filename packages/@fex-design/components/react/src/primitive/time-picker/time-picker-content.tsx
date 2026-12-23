import { getTimePickerDirection } from '@fex-design/core/time-picker/scroll'
import { PopoverContext } from '../popover/popover-context'
import { cn } from '@fex-design/utils'
import { use, type ComponentProps } from 'react'
import { PopoverContent } from '../popover'
import { useTimePickerContext } from './time-picker-context'

export interface TimePickerContentProps extends ComponentProps<typeof PopoverContent> {}

export function TimePickerContent({ className, style, ...props }: TimePickerContentProps) {
  const context = useTimePickerContext('TimePickerContent')
  const inheritedPopover = use(PopoverContext)
  const popover = context.parentPopover !== inheritedPopover ? inheritedPopover : null
  const dir = props.dir ?? getTimePickerDirection(inheritedPopover?.triggerRef.current)
  const classes = cn('overflow-hidden p-0', className)
  if (!popover) return <div {...props} dir={dir} className={classes} style={style} />
  return (
    <PopoverContent
      {...props}
      dir={dir}
      className={classes}
      style={{
        width: 'var(--floating-reference-width)',
        maxWidth: 'var(--floating-available-width)',
        maxHeight: 'var(--floating-available-height)',
        ...style,
      }}
    />
  )
}
