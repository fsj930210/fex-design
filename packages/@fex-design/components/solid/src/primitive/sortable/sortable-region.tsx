import { cn } from '@fex-design/utils'
import { splitProps } from 'solid-js'
import type { JSX } from 'solid-js'
import { useSortableContext } from './sortable-context'

export interface SortableRegionProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** 该区域在 items 里的容器 id。 */
  containerId: string
  children?: JSX.Element
}

/**
 * 额外排序区域：同一个 Root 下可以有多个容器，跨容器拖拽由 core 处理。
 * `containerId` 必须与 `items` 里的键一致；Item 用同名的 `containerId` 归属到区域。
 */
export function SortableRegion(props: SortableRegionProps) {
  const [local, rest] = splitProps(props, ['containerId', 'class', 'children'])
  const sortable = useSortableContext()

  return (
    <div
      {...rest}
      {...sortable.getContainerProps(local.containerId)}
      data-slot="sortable-region"
      class={cn(local.class)}
    >
      {local.children}
    </div>
  )
}
