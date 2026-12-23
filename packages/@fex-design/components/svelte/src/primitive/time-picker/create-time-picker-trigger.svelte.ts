import { getContext } from 'svelte'
import { fromStore } from 'svelte/store'
import type { HTMLAttributes } from 'svelte/elements'
import { popoverContextKey, type PopoverContext } from '../popover/popover-context'
import { timePickerContextKey, type TimePickerContext } from './context'

export function createTimePickerTrigger() {
  const context = getContext<TimePickerContext>(timePickerContextKey)
  const inheritedPopover = getContext<PopoverContext | undefined>(popoverContextKey)
  const popover = context.parentPopover !== inheritedPopover ? inheritedPopover : undefined
  const state = popover ? fromStore(popover.snapshot) : { current: { open: false } }
  function action(element: HTMLElement) {
    if (!popover) return
    popover.triggerElement.current = element
    popover.overlay.setReferenceElement(element)
    return {
      destroy() {
        if (popover.triggerElement.current === element) {
          popover.triggerElement.current = null
          popover.overlay.setReferenceElement(null)
        }
      },
    }
  }
  function info(event: Event) {
    return {
      target: event.target,
      currentTarget: event.currentTarget,
      event,
      preventDefault: () => event.preventDefault(),
      stopPropagation: () => event.stopPropagation(),
    }
  }
  function click(event: MouseEvent) {
    if (!event.defaultPrevented) popover?.overlay.trigger.click(info(event))
  }
  function focus(event: FocusEvent) {
    if (!event.defaultPrevented) popover?.overlay.trigger.focus(info(event))
  }
  function blur(event: FocusEvent) {
    if (!event.defaultPrevented) popover?.overlay.trigger.blur(info(event))
  }
  function props(): HTMLAttributes<HTMLElement> {
    return {
      'aria-haspopup': 'dialog',
      'aria-expanded': state.current.open,
      'data-state': state.current.open ? 'open' : 'closed',
      onclick: click,
      onfocusin: focus,
      onfocusout: blur,
    }
  }
  return { action, props, click, focus, blur }
}
