import { use, type HTMLAttributes, type RefCallback } from 'react'
import { useMemoizedFn } from '@fex-design/react/hooks/use-memoized-fn'
import { useCoreStore } from '@fex-design/react/hooks/use-core-store'
import { PopoverContext } from '../popover/popover-context'
import type { SnapshotStore } from '@fex-design/core/store/create-store'
import { useTimePickerContext } from './time-picker-context'

const CLOSED_SNAPSHOT = { open: false }
const NO_POPOVER_STORE: SnapshotStore<typeof CLOSED_SNAPSHOT> = {
  subscribe: () => () => {},
  getSnapshot: () => CLOSED_SNAPSHOT,
}

export function useTimePickerTrigger() {
  const context = useTimePickerContext('TimePickerTrigger')
  const inheritedPopover = use(PopoverContext)
  const popover = context.parentPopover !== inheritedPopover ? inheritedPopover : null
  const snapshot = useCoreStore(popover?.overlay ?? NO_POPOVER_STORE)
  const open = popover ? snapshot.open : context.snapshot.open
  const ref: RefCallback<HTMLElement> = useMemoizedFn((element) => {
    if (!popover) return
    popover.triggerRef.current = element
    popover.overlay.setReferenceElement(element)
  })
  const props: HTMLAttributes<HTMLElement> & { 'data-state': 'open' | 'closed' } = {
    'aria-haspopup': 'dialog',
    'aria-expanded': open,
    'data-state': open ? 'open' : 'closed',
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
