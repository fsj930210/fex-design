import type { CSSProperties, ReactNode } from 'react'
import {
  ContextMenuRoot,
  ContextMenuTrigger,
  ContextMenuContent,
  type ContextMenuRootProps,
} from '@fex-design/react/primitive/context-menu'
import { PopoverPortal } from '@fex-design/react/primitive/popover'
import { MenuItems, type MenuItemData, type MenuItemRenderers, type MenuClassNames, type MenuStyles } from '@fex-design/react/ui/menu'

export interface ContextMenuProps<T = unknown>
  extends Omit<ContextMenuRootProps<T>, 'children'>, MenuItemRenderers {
  items: readonly MenuItemData[]
  payload?: unknown
  className?: string
  dir?: 'ltr' | 'rtl'
  classNames?: ContextMenuClassNames
  styles?: ContextMenuStyles
  children?: ReactNode
}

export type ContextMenuClassNames = MenuClassNames & { content?: string }
export type ContextMenuStyles = MenuStyles & { content?: CSSProperties }

export function ContextMenu<T = unknown>({ items, payload, className, dir, children, menuProps, renderItem, classNames, styles, ...props }: ContextMenuProps<T>) {
  return (
    <ContextMenuRoot {...props} menuProps={menuProps}>
      <ContextMenuTrigger payload={payload}>
        {(binding) => {
          const { color: _nativeColor, ...buttonProps } = binding
          return <button {...buttonProps} dir={dir} className={className}>{children}</button>
        }}
      </ContextMenuTrigger>
      <PopoverPortal>
        <ContextMenuContent className={classNames?.content} style={styles?.content}>
          <MenuItems items={items} renderItem={renderItem} classNames={classNames} styles={styles} />
        </ContextMenuContent>
      </PopoverPortal>
    </ContextMenuRoot>
  )
}
