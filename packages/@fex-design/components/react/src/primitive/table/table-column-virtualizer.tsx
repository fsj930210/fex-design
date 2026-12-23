import type { VirtualColumnWindow } from '@fex-design/core/table/virtual-columns'
import type { ReactNode } from 'react'
import {
  useTableColumnVirtual,
  type UseTableColumnVirtualOptions,
} from './helpers/use-table-column-virtual'

export interface TableColumnVirtualizerProps extends UseTableColumnVirtualOptions {
  /**
   * 必须放在 `TableRoot` 子树内：列窗口依赖它发布的滚动视口。
   * render prop 返回的 `colgroup` / `thead` / `tbody` 仍是 `<table>` 的直接子元素。
   */
  children: (window: VirtualColumnWindow) => ReactNode
}

/**
 * 列虚拟化的桥接部件：把 core 计算的列窗口交给渲染层。
 *
 * 直接 render prop 而不是 context，是因为窗口只需要给同一次渲染的 colgroup / 表头 /
 * 表体共享，不需要跨组件树传递；放在 TableRoot 内即可拿到真正滚动的视口。
 */
export function TableColumnVirtualizer({
  children,
  ...options
}: TableColumnVirtualizerProps) {
  return <>{children(useTableColumnVirtual(options))}</>
}
