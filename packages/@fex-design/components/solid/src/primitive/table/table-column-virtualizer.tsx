import type { VirtualColumnWindow } from '@fex-design/core/table/use-table-options'
import type { Accessor, JSX } from 'solid-js'
import {
  createTableColumnVirtual,
  type UseTableColumnVirtualOptions,
} from './helpers/table-column-virtual'

export interface TableColumnVirtualizerProps extends UseTableColumnVirtualOptions {
  /**
   * 必须放在 `TableRoot` 子树内：列窗口依赖它发布的滚动视口。
   * 回调返回的 colgroup / thead / tbody 仍是 `<table>` 的直接子元素。
   */
  children: (window: Accessor<VirtualColumnWindow>) => JSX.Element
}

/** Solid 列虚拟化桥接部件：把 core 计算的列窗口交给渲染层。 */
export function TableColumnVirtualizer(props: TableColumnVirtualizerProps) {
  const window = createTableColumnVirtual(() => props)
  return <>{props.children(window)}</>
}
