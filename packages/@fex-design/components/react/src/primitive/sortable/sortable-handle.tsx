import { sortableHandleClassName } from '@fex-design/components-styles/sortable'
import { Button, type ButtonProps } from '@fex-design/react/primitive/button'
import { cn } from '@fex-design/utils'

export interface SortableHandleProps extends ButtonProps {}

/**
 * 拖拽把手：默认渲染内置 Button，样式与 props 完全可覆盖。
 *
 * 它只输出 `data-sortable-handle` 标记 —— pointerdown 会冒泡到 SortableItem，
 * 由 core 依据 `activation` 决定是否从 handle 起拖。需要把把手放到 item 之外
 * （portal / 工具栏）时，改用 `useSortable().getHandleProps(id)` 绑定。
 */
export function SortableHandle({
  className,
  variant = 'text',
  type = 'button',
  'data-slot': dataSlot = 'sortable-handle',
  ...props
}: SortableHandleProps) {
  return (
    <Button
      {...props}
      variant={variant}
      type={type}
      data-slot={dataSlot}
      data-sortable-handle=""
      className={cn(sortableHandleClassName, className)}
    />
  )
}
