import { createDropdown } from '../../dropdown/create-dropdown'
import type { DropdownOptions } from '../../dropdown/types'
import type { OverlayEventInfo } from '../types'
import type { PopoverController } from '../../popover/create-popover'
import type {
  ContextMenuController,
  ContextMenuOptions,
  ContextMenuSnapshot,
  ContextMenuTarget,
} from './types'

function pointReference(clientX: number, clientY: number) {
  return {
    getBoundingClientRect: () => ({
      x: clientX,
      y: clientY,
      top: clientY,
      left: clientX,
      right: clientX,
      bottom: clientY,
      width: 0,
      height: 0,
      toJSON: () => ({}),
    }),
  }
}

function toDropdownOptions<T>(
  next: ContextMenuOptions<T>,
  getActiveTarget: () => ContextMenuTarget<T> | null,
  clearActiveTarget: () => void,
): DropdownOptions {
  return {
    allowContextMenu: true,
    popoverProps: {
      ...next.popoverProps,
      open: next.open,
      defaultOpen: next.defaultOpen,
      placement: next.popoverProps?.placement ?? 'right',
      align: next.popoverProps?.align ?? 'start',
      trigger: ['context-menu'],
      onOpenChange: (open, info) => {
        const target = getActiveTarget()
        const changeInfo = {
          reason: info.reason,
          payload: target?.payload,
          target: target?.element ?? null,
          ...(target ? { clientX: target.clientX, clientY: target.clientY } : {}),
          event: info.event,
        }
        if (!open) clearActiveTarget()
        next.onOpenChange?.(open, {
          ...changeInfo,
        })
      },
    },
    menuProps: next.menuProps,
    closeOnSelect: next.closeOnSelect,
  }
}

export function createContextMenuController<T>(
  options: ContextMenuOptions<T> = {},
  parent?: PopoverController,
): ContextMenuController<T> {
  let activeTarget: ContextMenuTarget<T> | null = null
  let cleanupTrigger: (() => void) | undefined
  const clearActiveTarget = () => {
    activeTarget = null
  }
  const dropdown = createDropdown(
    toDropdownOptions(options, () => activeTarget, clearActiveTarget),
    parent,
  )

  return {
    overlay: dropdown.overlay,
    menu: dropdown.menu,
    dom: dropdown.dom,
    bindTrigger: dropdown.bindTrigger,
    bindContent: dropdown.bindContent,
    bindFloatingContent: dropdown.bindFloatingContent,
    triggerKeyDown: dropdown.triggerKeyDown,
    getSnapshot: () => ({ overlay: dropdown.overlay.getSnapshot(), target: activeTarget }),
    subscribe: (listener) => dropdown.overlay.subscribe(listener),
    setOptions: (nextOptions) =>
      dropdown.setOptions(toDropdownOptions(nextOptions, () => activeTarget, clearActiveTarget)),
    openAt: (target, event: OverlayEventInfo) => {
      activeTarget = target
      cleanupTrigger?.()
      cleanupTrigger = target.element ? dropdown.bindTrigger(target.element) : undefined
      dropdown.overlay.setVirtualReference(pointReference(target.clientX, target.clientY))
      event.preventDefault?.()
      dropdown.overlay.trigger.contextMenu(event)
    },
    close: (info) => dropdown.overlay.close({ reason: 'manual', event: info?.event }),
    destroy: () => {
      cleanupTrigger?.()
      dropdown.destroy()
    },
  }
}
