import { useComposedRef } from '@fex-design/react/hooks/use-composed-ref'
import type { HTMLAttributes, ReactNode, Ref } from 'react'
import { useSortableContext } from './sortable-context'

export interface SortableRegionProps extends HTMLAttributes<HTMLDivElement> {
  /** 该区域在 items 里的容器 id。 */
  containerId: string
  ref?: Ref<HTMLDivElement>
  children?: ReactNode
}

/**
 * 额外排序区域：同一个 Root 下可以有多个容器，跨容器拖拽由 core 处理。
 * `containerId` 必须与 `items` 里的键一致；Item 用同名的 `containerId` 归属到区域。
 */
export function SortableRegion({
  containerId,
  className,
  children,
  ref,
  ...props
}: SortableRegionProps) {
  const sortable = useSortableContext()
  const regionProps = sortable.getContainerProps(containerId)
  const composedRef = useComposedRef<HTMLDivElement>(regionProps.ref, ref)

  return (
    <div
      {...props}
      {...regionProps}
      ref={composedRef}
      data-slot="sortable-region"
      className={className}
    >
      {children}
    </div>
  )
}
