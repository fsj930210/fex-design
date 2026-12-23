import type { MenuController, MenuOptions } from '../../menu/types'
import type { PopoverController } from '../../popover/create-popover'
import type { PopoverOptions } from '../../popover/types'
import type { OverlayEventInfo } from '../types'

export interface ContextMenuTarget<T> {
  payload: T | undefined
  element: HTMLElement | null
  clientX: number
  clientY: number
  event: unknown
}

export interface ContextMenuOpenChangeInfo<T> {
  reason: string
  payload: T | undefined
  target: HTMLElement | null
  clientX?: number
  clientY?: number
  event?: unknown
}

export interface ContextMenuOptions<T> {
  open?: PopoverOptions['open']
  defaultOpen?: PopoverOptions['defaultOpen']
  popoverProps?: Omit<PopoverOptions, 'trigger' | 'open' | 'defaultOpen' | 'onOpenChange'> | undefined
  menuProps?: Omit<MenuOptions, 'layout' | 'inlineAccordion'> | undefined
  closeOnSelect?: boolean | undefined
  onOpenChange?: ((open: boolean, info: ContextMenuOpenChangeInfo<T>) => void) | undefined
}

export interface ContextMenuSnapshot<T> {
  overlay: ReturnType<PopoverController['getSnapshot']>
  target: ContextMenuTarget<T> | null
}

export interface ContextMenuController<T> {
  overlay: PopoverController
  menu: MenuController
  dom: ReturnType<typeof import('../../menu/create-menu-dom').createMenuDom>
  bindTrigger: (element: HTMLElement) => () => void
  bindContent: (element: HTMLElement) => () => void
  bindFloatingContent: (element: HTMLElement) => () => void
  triggerKeyDown: (event: KeyboardEvent) => void
  getSnapshot: () => ContextMenuSnapshot<T>
  subscribe: (listener: () => void) => () => void
  setOptions: (options: ContextMenuOptions<T>) => void
  openAt: (target: ContextMenuTarget<T>, event: OverlayEventInfo) => void
  close: (event?: Partial<{ event: unknown }>) => void
  destroy: () => void
}
