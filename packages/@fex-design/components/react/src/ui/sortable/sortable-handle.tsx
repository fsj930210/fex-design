import { GripVerticalIcon } from '@fex-design/react/icons/grip-vertical'
import {
  SortableHandle as PrimitiveSortableHandle,
  type SortableHandleProps as PrimitiveSortableHandleProps,
} from '@fex-design/react/primitive/sortable'
import { cn } from '@fex-design/utils'
import { useSortableUiContext } from './sortable-context'

export type SortableHandleProps = PrimitiveSortableHandleProps

/**
 * 拖拽把手：位置完全由调用方决定，放在行内容的任意位置即可。
 *
 * 只启用把手起拖需要同时设 `activation={['handle']}`。
 * 未传 children 时渲染内置图标；`classNames.handle` / `styles.handle` 由此读取。
 */
export function SortableHandle({ className, style, children, ...props }: SortableHandleProps) {
  const { classNames, styles } = useSortableUiContext()

  return (
    <PrimitiveSortableHandle
      {...props}
      className={cn(classNames?.handle, className)}
      style={{ ...styles?.handle, ...style }}
    >
      {children ?? <GripVerticalIcon className="size-4" />}
    </PrimitiveSortableHandle>
  )
}
