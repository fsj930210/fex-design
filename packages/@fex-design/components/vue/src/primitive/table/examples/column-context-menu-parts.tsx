/// <reference types="vue/jsx" />
import { cloneVNode, type VNode } from 'vue'
import {
  TableColumnContextMenu,
  TableColumnSortButton,
  defaultTableFeatures,
  type ColumnDef,
} from '@fex-design/vue/primitive/table'
import type { TablePerson } from './_table-example-utils'

const sortableHeader = (label: string) =>
  ({ column }: { column: any }) => (
    <div class="flex items-center gap-1">
      <span>{label}</span>
      <TableColumnSortButton column={column} />
    </div>
  )

/** 右键菜单示例的列定义与表头包装：菜单与表头节点用 JSX 表达。 */
export function createColumnContextMenuParts(
  getTable: () => any,
  report: (message: string) => void,
): {
  columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[]
  wrapHeader: (header: any, node: VNode) => VNode
} {
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: sortableHeader('Name') },
    { accessorKey: 'department', header: sortableHeader('Department') },
    { accessorKey: 'status', header: sortableHeader('Status') },
    {
      accessorKey: 'progress',
      header: sortableHeader('Progress'),
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ]

  /** 每个表头都是右键触发区（整块 th 都能右键）。 */
  function wrapHeader(header: any, node: VNode): VNode {
    const column = header.column
    return (
      <TableColumnContextMenu
        column={column}
        table={getTable()}
        trigger={(triggerProps: Record<string, unknown>) => {
          const { type: _type, onContextmenu, ...rest } = triggerProps
          return cloneVNode(node, {
            ...rest,
            onContextmenu: (event: MouseEvent) => {
              report(`已打开「${column.id}」列的右键菜单`)
              ;(onContextmenu as ((event: MouseEvent) => void) | undefined)?.(event)
            },
          } as Record<string, unknown>)
        }}
      />
    ) as VNode
  }

  return { columns, wrapHeader }
}
