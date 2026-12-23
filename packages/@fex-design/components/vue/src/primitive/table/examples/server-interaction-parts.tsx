/// <reference types="vue/jsx" />
import { cloneVNode, type VNode } from 'vue'
import {
  TableColumnContextMenu,
  TableColumnFilterPanel,
  TableColumnSortButton,
  defaultTableFeatures,
  type ColumnDef,
} from '@fex-design/vue/primitive/table'
import type { TablePerson } from './_table-example-utils'

/**
 * 表头控件放在组件外：setState 会重渲染表格，内联 header 每次都是新组件类型，
 * 会让筛选面板这类带浮层的子树被卸载。
 */
const sortableHeader =
  (label: string, withFilter = false) =>
  ({ column }: { column: any }) => (
    <div class="flex items-center gap-1">
      <span>{label}</span>
      <TableColumnSortButton column={column} />
      {withFilter ? <TableColumnFilterPanel column={column} /> : null}
    </div>
  )

/** 服务端交互示例的列定义：表头排序/筛选控件用 JSX 表达。 */
export function createServerInteractionColumns(): ColumnDef<
  typeof defaultTableFeatures,
  TablePerson
>[] {
  return [
    {
      accessorKey: 'name',
      size: 200,
      header: sortableHeader('Name', true),
      meta: { filter: { type: 'input', queryKey: 'name' } },
      filterFn: 'includesString',
    },
    { accessorKey: 'department', size: 200, header: sortableHeader('Department') },
    {
      accessorKey: 'status',
      size: 160,
      header: sortableHeader('Status'),
      meta: {
        filter: {
          type: 'radio-select',
          queryKey: 'status',
          options: ['active', 'paused', 'invited'].map((value) => ({ value, label: value })),
        },
      },
      filterFn: 'equalsString',
    },
  ] as unknown as ColumnDef<typeof defaultTableFeatures, TablePerson>[]
}

/** 右键整块表头打开菜单：菜单与触发节点包装用 JSX 表达。 */
export function createServerHeaderWrapper(getTable: () => any) {
  return function wrapHeader(header: any, node: VNode): VNode {
    const column = header.column
    if (column.columns?.length) return node
    return (
      <TableColumnContextMenu
        column={column}
        table={getTable()}
        items={[
          'pin',
          'move-left',
          'move-right',
          'visibility',
          'autosize',
          'autosize-all',
          'reset-size',
        ]}
        trigger={(props: Record<string, unknown>) => cloneVNode(node, props as any)}
      />
    ) as VNode
  }
}
