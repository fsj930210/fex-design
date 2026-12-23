import { sortableOverlayClassName } from '@fex-design/components-styles/sortable'
import type { SortableId } from '@fex-design/core/sortable/types'
import { cn } from '@fex-design/utils'
import { Show, splitProps } from 'solid-js'
import type { JSX } from 'solid-js'
import { Portal } from 'solid-js/web'
import { useSortableContext } from './sortable-context'
import { mergeSortableStyle } from './sortable-style'

export interface SortableOverlayProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'> {
  /**
   * 挂载节点。默认就地渲染在 Root 内：浮层必须和 item 处在同一条 CSS 继承链上，
   * 否则 Root 上设置的 CSS 变量与主题在浮层里拿不到，浮层就不是 item 的副本了。
   * 需要脱离当前层叠上下文时再传容器，传了就 portal 过去。
   */
  container?: Node
  children?:
    | JSX.Element
    | ((state: { activeId: SortableId; style: JSX.CSSProperties }) => JSX.Element)
}

export function SortableOverlay(props: SortableOverlayProps) {
  const [local, rest] = splitProps(props, ['class', 'style', 'children', 'container'])
  const sortable = useSortableContext()

  return (
    <Show when={sortable.snapshot().activeId}>
      {(activeId) => {
        const overlay = (
          <div
            {...rest}
            data-slot="sortable-overlay"
            data-sortable-overlay=""
            class={cn(sortableOverlayClassName, local.class)}
            style={mergeSortableStyle(local.style, sortable.getOverlayStyle())}
          >
            {typeof local.children === 'function'
              ? local.children({ activeId: activeId(), style: sortable.getOverlayStyle() })
              : local.children}
          </div>
        )

        return local.container ? <Portal mount={local.container}>{overlay}</Portal> : overlay
      }}
    </Show>
  )
}
