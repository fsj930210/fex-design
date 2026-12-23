/// <reference types="vue/jsx" />
import { createRowNumberColumn, defaultTableFeatures, type ColumnDef } from '@fex-design/vue/ui/table'
import type { TablePerson } from './_table-example-utils'

/** 序号示例的列定义：状态 cell 用 JSX 表达，scope 由 SFC 以参数传入。 */
export function createRowNumberColumns(
  scope: 'page' | 'all',
): ColumnDef<typeof defaultTableFeatures, TablePerson>[] {
  return [
    createRowNumberColumn<typeof defaultTableFeatures, TablePerson>({ scope }),
    { accessorKey: 'name', header: 'Name', size: 190 },
    { accessorKey: 'department', header: 'Department', size: 150 },
    {
      accessorKey: 'status',
      header: 'Status',
      size: 110,
      cell: ({ getValue }) => <span class="capitalize">{getValue<string>()}</span>,
    },
  ]
}
