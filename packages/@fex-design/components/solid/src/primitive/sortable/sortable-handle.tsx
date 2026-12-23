import { sortableHandleClassName } from '@fex-design/components-styles/sortable'
import { Button, type ButtonProps } from '@fex-design/solid/primitive/button'
import { cn } from '@fex-design/utils'
import { splitProps } from 'solid-js'

export interface SortableHandleProps extends ButtonProps {}

/**
 * 拖拽把手：默认渲染内置 Button，样式与 props 完全可覆盖。
 * 只输出 `data-sortable-handle` 标记，pointerdown 由 core 依据 `activation` 判定。
 */
export function SortableHandle(props: SortableHandleProps) {
  const [local, rest] = splitProps(props, ['class', 'variant', 'type', 'data-slot'])

  return (
    <Button
      {...rest}
      variant={local.variant ?? 'text'}
      type={local.type ?? 'button'}
      data-slot={local['data-slot'] ?? 'sortable-handle'}
      data-sortable-handle=""
      class={cn(sortableHandleClassName, local.class)}
    />
  )
}
