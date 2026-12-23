import { onCleanup, useContext, type JSX } from 'solid-js'
import { PopoverContext } from '../popover/popover-context'
import { useTimePickerContext } from './time-picker-context'

export function useTimePickerTrigger() {
  const context = useTimePickerContext('TimePickerTrigger')
  const inheritedPopover = useContext(PopoverContext)
  const popover = context.parentPopover !== inheritedPopover ? inheritedPopover : undefined
  const ref = (element: HTMLElement) => {
    if (!popover) return
    popover.triggerElement.current = element
    popover.overlay.setReferenceElement(element)
  }
  onCleanup(() => {
    if (!popover) return
    popover.triggerElement.current = null
    popover.overlay.setReferenceElement(null)
  })
  const props: JSX.HTMLAttributes<HTMLElement> & { readonly 'data-state': 'open' | 'closed' } = {
    'aria-haspopup': 'dialog',
    get 'data-state'() {
      return popover?.snapshot().open ? 'open' : 'closed'
    },
    get 'aria-expanded'() {
      return popover?.snapshot().open ?? false
    },
    onClick(event) {
      if (!event.defaultPrevented)
        popover?.overlay.trigger.click({
          target: event.target,
          currentTarget: event.currentTarget,
          event,
          preventDefault: () => event.preventDefault(),
          stopPropagation: () => event.stopPropagation(),
        })
    },
    onBlur(event) {
      if (!event.defaultPrevented)
        popover?.overlay.trigger.blur({
          target: event.target,
          currentTarget: event.currentTarget,
          event,
          preventDefault: () => event.preventDefault(),
          stopPropagation: () => event.stopPropagation(),
        })
    },
    onFocus(event) {
      if (!event.defaultPrevented)
        popover?.overlay.trigger.focus({
          target: event.target,
          currentTarget: event.currentTarget,
          event,
          preventDefault: () => event.preventDefault(),
          stopPropagation: () => event.stopPropagation(),
        })
    },
  }
  return { props, ref }
}
