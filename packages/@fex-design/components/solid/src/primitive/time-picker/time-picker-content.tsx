import { getTimePickerDirection } from '@fex-design/core/time-picker/scroll'
import { PopoverContext } from '../popover/popover-context'
import { cn } from '@fex-design/utils'
import { useContext, type ComponentProps } from 'solid-js'
import { PopoverContent } from '../popover'
import { useTimePickerContext } from './time-picker-context'

export type TimePickerContentProps = ComponentProps<typeof PopoverContent>

export function TimePickerContent(props: TimePickerContentProps) {
  const context = useTimePickerContext('TimePickerContent')
  const inheritedPopover = useContext(PopoverContext)
  const popover = context.parentPopover !== inheritedPopover ? inheritedPopover : undefined
  const dir = () => props.dir ?? getTimePickerDirection(inheritedPopover?.triggerElement.current)
  const classes = () => cn('overflow-hidden p-0', props.class)
  const style = () =>
    typeof props.style === 'string'
      ? 'width:var(--floating-reference-width);max-width:var(--floating-available-width);max-height:var(--floating-available-height);' +
        props.style
      : {
          width: 'var(--floating-reference-width)',
          'max-width': 'var(--floating-available-width)',
          'max-height': 'var(--floating-available-height)',
          ...props.style,
        }
  return popover ? (
    <PopoverContent {...props} dir={dir()} class={classes()} style={style()} />
  ) : (
    <div {...props} dir={dir()} class={classes()} style={props.style} />
  )
}
