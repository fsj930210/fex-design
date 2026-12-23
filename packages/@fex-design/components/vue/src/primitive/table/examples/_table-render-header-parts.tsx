/// <reference types="vue/jsx" />
import type { VNode } from 'vue'
import TableRenderHeadCell from './_table-render-head-cell.vue'

/** 给 wrapHeader 创建表头单元格节点：用 JSX 工厂表达，替代在 SFC 里调 h()。 */
export function createHeadCell(
  header: any,
  headerClassName: (header: any) => string | undefined,
  getHeaderProps: ((header: any) => Record<string, any> | undefined) | undefined,
): VNode {
  return (
    <TableRenderHeadCell
      header={header}
      headerClassName={headerClassName}
      getHeaderProps={getHeaderProps}
    />
  ) as VNode
}
