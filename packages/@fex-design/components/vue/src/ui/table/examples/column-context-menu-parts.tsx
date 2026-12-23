/// <reference types="vue/jsx" />
import { TableColumnSortButton, defaultTableFeatures, type ColumnDef } from '@fex-design/vue/ui/table'
import type { TablePerson } from './_table-example-utils'

const sortableHeader = (label: string) =>
  ({ column }: { column: any }) => (
    <div class="flex items-center gap-1">
      <span>{label}</span>
      <TableColumnSortButton column={column} />
    </div>
  )

/** 右键菜单示例的列定义：表头文字 + 排序按钮用 JSX 表达。 */
export function createColumnContextMenuColumns(): ColumnDef<
  typeof defaultTableFeatures,
  TablePerson
>[] {
  return [
    { accessorKey: 'name', header: sortableHeader('Name') },
    { accessorKey: 'department', header: sortableHeader('Department') },
    { accessorKey: 'status', header: sortableHeader('Status') },
    {
      accessorKey: 'progress',
      header: sortableHeader('Progress'),
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ]
}
