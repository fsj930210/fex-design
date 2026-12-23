import { createContextMenuController } from '@fex-design/core/overlay/context-menu/create-context-menu-controller'
import type { ContextMenuOptions } from '@fex-design/core/overlay/context-menu/types'
import {
  createEffect,
  onCleanup,
  splitProps,
  type JSX,
  type ParentProps,
} from 'solid-js'
import { createCoreStoreSignal } from '@fex-design/solid/primitives/create-core-store-signal'
import { ContextMenuContext } from './context'
import { PopoverContext } from '../popover/popover-context'
import { MenuContext, MenuLevelContext, SubMenuContext } from '../menu/context'

export interface ContextMenuProps<T = unknown>
  extends Omit<ParentProps, 'children'>, Omit<ContextMenuOptions<T>, 'onOpenChange'> {
  children: JSX.Element | (() => JSX.Element)
  onOpenChange?: ContextMenuOptions<T>['onOpenChange']
}
export type ContextMenuRootProps<T = unknown> = ContextMenuProps<T>

function ContextMenuChildren(props: { children: JSX.Element | (() => JSX.Element) }) {
  const content = props.children
  return typeof content === 'function' ? content() : content
}

export function ContextMenuRoot(props: ContextMenuProps<any>) {
  const [local] = splitProps(props, [
    'children',
    'open',
    'defaultOpen',
    'onOpenChange',
    'popoverProps',
    'menuProps',
    'closeOnSelect',
  ])
  const controller = createContextMenuController<any>({
    open: local.open,
    defaultOpen: local.defaultOpen,
    popoverProps: local.popoverProps,
    menuProps: local.menuProps,
    closeOnSelect: local.closeOnSelect,
    onOpenChange(nextOpen, info) {
      local.onOpenChange?.(nextOpen, info)
    },
  })
  createEffect(() =>
    controller.setOptions({
      open: local.open,
      defaultOpen: local.defaultOpen,
      popoverProps: local.popoverProps,
      menuProps: local.menuProps,
      closeOnSelect: local.closeOnSelect,
      onOpenChange(nextOpen, info) {
        local.onOpenChange?.(nextOpen, info)
      },
    }),
  )
  const snapshot = createCoreStoreSignal(controller)
  const overlaySnapshot = createCoreStoreSignal(controller.overlay)
  const popover = {
    overlay: controller.overlay,
    snapshot: overlaySnapshot,
    arrowElement: { current: null },
    contentElement: { current: null },
    triggerElement: { current: null },
    hoverAncestors: controller.overlay.ancestors,
  }
  onCleanup(() => controller.destroy())
  return (
    <ContextMenuContext.Provider value={{ controller, snapshot }}>
      <PopoverContext.Provider value={popover}>
        <MenuContext.Provider value={controller.dom}>
          <MenuLevelContext.Provider value={undefined}>
            <SubMenuContext.Provider value={undefined}>
              <ContextMenuChildren children={props.children} />
            </SubMenuContext.Provider>
          </MenuLevelContext.Provider>
        </MenuContext.Provider>
      </PopoverContext.Provider>
    </ContextMenuContext.Provider>
  )
}

