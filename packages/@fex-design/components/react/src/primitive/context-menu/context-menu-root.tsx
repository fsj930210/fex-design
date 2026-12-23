import { type ReactNode } from 'react'
import type { ContextMenuOptions } from '@fex-design/core/overlay/context-menu/types'
import { useContextMenuBinding } from './use-context-menu'
import { ContextMenuContext } from './context'
import { MenuContext, MenuLevelContext, SubMenuContext } from '../menu/context'
import { PopoverContext } from '../popover/popover-context'

export interface ContextMenuRootProps<T = unknown>
  extends Omit<ContextMenuOptions<T>, 'onOpenChange'> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: ContextMenuOptions<T>['onOpenChange']
  children?: ReactNode
}

export function ContextMenuRoot<T = unknown>({
  children,
  open,
  defaultOpen,
  onOpenChange,
  popoverProps,
  menuProps,
  closeOnSelect,
}: ContextMenuRootProps<T>) {
  const binding = useContextMenuBinding({
    open,
    defaultOpen,
    popoverProps,
    menuProps,
    closeOnSelect,
    onOpenChange,
  })
  const { controller, popover } = binding
  return (
    <ContextMenuContext value={{ controller }}>
      <PopoverContext value={popover}>
        <MenuContext value={controller.dom}>
          <MenuLevelContext value={undefined}>
            <SubMenuContext value={undefined}>{children}</SubMenuContext>
          </MenuLevelContext>
        </MenuContext>
      </PopoverContext>
    </ContextMenuContext>
  )
}

