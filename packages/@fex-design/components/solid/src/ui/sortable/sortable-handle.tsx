import {
  SortableHandle as PrimitiveSortableHandle,
  type SortableHandleProps as PrimitiveSortableHandleProps,
} from '@fex-design/solid/primitive/sortable'
import { GripVerticalIcon } from '@fex-design/solid/icons/grip-vertical'
import { cn } from '@fex-design/utils'
import { splitProps } from 'solid-js'
import { useSortableUiContext } from './sortable-context'
import { mergeSortableStyle } from './sortable-helpers'

export type SortableHandleProps = PrimitiveSortableHandleProps

/**
 * 拖拽把手：位置完全由调用方决定，放在行内容的任意位置即可。
 *
 * 只启用把手起拖需要同时设 `activation={['handle']}`。
 * 未传 children 时渲染内置图标；`classNames.handle` / `styles.handle` 由此读取。
 */
export function SortableHandle(props: SortableHandleProps) {
  const context = useSortableUiContext()
  const [local, rest] = splitProps(props, ['class', 'style', 'children'])

  return (
    <PrimitiveSortableHandle
      {...rest}
      class={cn(context.classNames?.handle, local.class)}
      style={mergeSortableStyle(local.style, context.styles?.handle)}
      children={local.children ?? <GripVerticalIcon class="size-4" />}
    />
  )
}
