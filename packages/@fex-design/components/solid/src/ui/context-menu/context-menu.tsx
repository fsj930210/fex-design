import type { ParentProps, JSX } from 'solid-js'
import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent, type ContextMenuRootProps } from '@fex-design/solid/primitive/context-menu'
import { PopoverPortal } from '@fex-design/solid/primitive/popover'
import { MenuItems, type MenuItemData, type MenuItemRenderers, type MenuClassNames, type MenuStyles } from '@fex-design/solid/ui/menu'
export type ContextMenuClassNames = MenuClassNames & { content?: string }
export type ContextMenuStyles = MenuStyles & { content?: JSX.CSSProperties }
export type ContextMenuProps<T = unknown> = ParentProps<ContextMenuRootProps<T> & MenuItemRenderers & { items: readonly MenuItemData[]; payload?: unknown; class?: string; dir?: 'ltr' | 'rtl'; classNames?: ContextMenuClassNames; styles?: ContextMenuStyles }>

function contentProps(className: string | undefined, style: JSX.CSSProperties | undefined) {
  return {
    ...(className === undefined ? {} : { class: className }),
    ...(style === undefined ? {} : { style }),
  }
}

export function ContextMenu<T = unknown>(props: ContextMenuProps<T>) {
  return <ContextMenuRoot {...props}><ContextMenuTrigger payload={props.payload}>{(binding) => <button {...binding.props} ref={binding.ref} dir={props.dir} class={props.class}>{props.children}</button>}</ContextMenuTrigger><PopoverPortal><ContextMenuContent {...contentProps(props.classNames?.content, props.styles?.content)}><MenuItems items={props.items} renderItem={props.renderItem} classNames={props.classNames} styles={props.styles} /></ContextMenuContent></PopoverPortal></ContextMenuRoot>
}
