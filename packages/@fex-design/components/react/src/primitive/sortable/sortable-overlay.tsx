import { sortableOverlayClassName } from '@fex-design/components-styles/sortable'
import type { SortableId } from '@fex-design/core/sortable/types'
import { cn } from '@fex-design/utils'
import { createPortal } from 'react-dom'
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'
import { useSortableContext } from './sortable-context'

export interface SortableOverlayRenderState {
  activeId: SortableId
  style: CSSProperties
}

export interface SortableOverlayProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /**
   * 挂载节点。默认就地渲染在 Root 内：浮层必须和 item 处在同一条 CSS 继承链上，
   * 否则 Root 上设置的 CSS 变量与主题在浮层里拿不到，浮层就不是 item 的副本了。
   * 需要脱离当前层叠上下文时再传容器，传了就 portal 过去。
   */
  container?: Element | DocumentFragment | null
  children: ReactNode | ((state: SortableOverlayRenderState) => ReactNode)
}

export function SortableOverlay({
  className,
  children,
  style,
  container,
  ...props
}: SortableOverlayProps) {
  const sortable = useSortableContext()
  const activeId = sortable.activeId
  if (!activeId) return null

  const overlayStyle: CSSProperties = { ...style, ...sortable.getOverlayStyle() }
  const state: SortableOverlayRenderState = { activeId, style: overlayStyle }

  const overlay = (
    <div
      {...props}
      data-slot="sortable-overlay"
      data-sortable-overlay=""
      className={cn(sortableOverlayClassName, className)}
      style={overlayStyle}
    >
      {typeof children === 'function' ? children(state) : children}
    </div>
  )

  return container ? createPortal(overlay, container) : overlay
}
