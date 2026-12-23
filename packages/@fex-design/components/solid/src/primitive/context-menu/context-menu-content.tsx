import { menuContentClassName, menuRootClassName } from '@fex-design/components-styles/menu'
import { popoverMenuContentClassName } from '@fex-design/components-styles/popover'
import { cn } from '@fex-design/utils'
import { onCleanup, type JSX, type ParentProps } from 'solid-js'
import { createCoreStoreSignal } from '@fex-design/solid/primitives/create-core-store-signal'
import { PopoverContent } from '../popover'
import { useContextMenuContext } from './context'

export interface ContextMenuContentProps extends ParentProps {
  class?: string
  role?: 'menu'
  style?: string | JSX.CSSProperties
  ref?: JSX.HTMLAttributes<HTMLDivElement>['ref']
}

export function ContextMenuContent(props: ContextMenuContentProps) {
  const context = useContextMenuContext('ContextMenuContent')
  const menuSnapshot = createCoreStoreSignal(context.controller.menu)
  let unbind: (() => void) | undefined
  // 菜单 DOM 绑定必须挂到浮层元素上，dir、aria、键盘导航和焦点都由 core menu 在这条绑定上同步。
  const setContentElement = (element: HTMLDivElement) => {
    unbind?.()
    const stop = context.controller.bindContent(element)
    unbind = stop
    // PopoverContent 可能在不销毁当前组件的情况下卸载宿主元素。
    onCleanup(() => {
      stop()
      if (unbind === stop) unbind = undefined
    })
    if (typeof props.ref === 'function') props.ref(element)
  }
  return (
    <PopoverContent
      {...props}
      ref={setContentElement}
      role={props.role ?? 'menu'}
      class={cn(
        popoverMenuContentClassName,
        menuRootClassName({ size: menuSnapshot().size, color: 'none' }),
        menuContentClassName({ layout: 'vertical', background: 'none' }),
        props.class,
      )}
    />
  )
}
