import type { ContextMenuController } from '@fex-design/core/overlay/context-menu/types'
import type { JSX } from 'solid-js'
import { PopoverTrigger } from '../popover'
import { useContextMenuContext } from './context'

export interface ContextMenuTriggerProps<T = unknown> {
  payload?: T
    children: (args: {
    ref: (element: HTMLButtonElement) => void
    props: Record<string, unknown>
    state: ReturnType<ContextMenuController<T>['getSnapshot']>
    }) => JSX.Element
}

export function ContextMenuTrigger(props: ContextMenuTriggerProps<any>) {
  const context = useContextMenuContext<any>('ContextMenuTrigger')

  return (
    <PopoverTrigger>
      {(popover) => {
        const contextProps = {
          ...popover.props,
          'aria-haspopup': 'menu',
          onContextMenu: (event: MouseEvent) => {
            if (event.defaultPrevented) return
            const current = event.currentTarget as HTMLElement
            context.controller.openAt(
              {
                payload: props.payload,
                element: current,
                clientX: event.clientX,
                clientY: event.clientY,
                event,
              },
              {
                target: event.target,
                currentTarget: event.currentTarget,
                clientX: event.clientX,
                clientY: event.clientY,
                button: event.button,
                event,
                preventDefault: event.preventDefault.bind(event),
                stopPropagation: event.stopPropagation.bind(event),
              },
            )
          },
          onKeyDown: (event: KeyboardEvent) => {
            if ((event.shiftKey && event.key === 'F10') || event.key === 'ContextMenu') {
              event.preventDefault()
              const current = event.currentTarget as HTMLElement
              const rect = current.getBoundingClientRect()
              context.controller.openAt(
                { payload: props.payload, element: current, clientX: rect.left, clientY: rect.bottom, event },
                {
                  target: event.target,
                  currentTarget: event.currentTarget,
                  clientX: rect.left,
                  clientY: rect.bottom,
                  event,
                  preventDefault: event.preventDefault.bind(event),
                  stopPropagation: event.stopPropagation.bind(event),
                },
              )
            }
          },
        }
        return props.children({
          ref: popover.ref,
          props: contextProps,
          state: context.snapshot(),
        })
      }}
    </PopoverTrigger>
  )
}

