import type { KeyboardEvent, MouseEvent } from 'react'
import { PopoverTrigger, type PopoverTriggerProps } from '../popover'
import { useContextMenuContext } from './context'

export type ContextMenuTriggerProps = Omit<
  PopoverTriggerProps,
  'onContextMenu' | 'onKeyDown' | 'aria-haspopup'
> & {
  payload?: unknown
  onContextMenu?: PopoverTriggerProps['onContextMenu']
  onKeyDown?: PopoverTriggerProps['onKeyDown']
}

function eventInfo(event: MouseEvent<HTMLButtonElement> | KeyboardEvent<HTMLButtonElement>) {
  return {
    target: event.target,
    currentTarget: event.currentTarget,
    clientX: 'clientX' in event ? event.clientX : undefined,
    clientY: 'clientY' in event ? event.clientY : undefined,
    button: 'button' in event ? event.button : undefined,
    event: event.nativeEvent,
    preventDefault: () => event.preventDefault(),
    stopPropagation: () => event.stopPropagation(),
  }
}

export function ContextMenuTrigger({
  payload,
  onContextMenu,
  onKeyDown,
  ...props
}: ContextMenuTriggerProps) {
  const { controller } = useContextMenuContext()

  return (
    <PopoverTrigger
      {...props}
      aria-haspopup="menu"
      onContextMenu={(event) => {
        onContextMenu?.(event)
        if (event.defaultPrevented) return
        controller.openAt(
          {
            payload,
            element: event.currentTarget,
            clientX: event.clientX,
            clientY: event.clientY,
            event: event.nativeEvent,
          },
          eventInfo(event),
        )
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        if ((event.shiftKey && event.key === 'F10') || event.key === 'ContextMenu') {
          event.preventDefault()
          const rect = event.currentTarget.getBoundingClientRect()
          controller.openAt(
            {
              payload,
              element: event.currentTarget,
              clientX: rect.left,
              clientY: rect.bottom,
              event: event.nativeEvent,
            },
            eventInfo(event),
          )
        }
      }}
    />
  )
}
