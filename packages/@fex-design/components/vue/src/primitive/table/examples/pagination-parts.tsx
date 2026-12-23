/// <reference types="vue/jsx" />
import { defaultTableFeatures, type ColumnDef } from '@fex-design/vue/primitive/table'
import type { TablePerson } from './_table-example-utils'

/** 分页示例的列定义：状态单元格用 JSX 表达。 */
export function createPaginationColumns(): ColumnDef<typeof defaultTableFeatures, TablePerson>[] {
  return [
    { accessorKey: 'name', header: 'Name', size: 200 },
    { accessorKey: 'department', header: 'Department', size: 150 },
    {
      accessorKey: 'status',
      header: 'Status',
      size: 110,
      cell: ({ getValue }) => <span class="capitalize">{String(getValue())}</span>,
    },
    {
      accessorKey: 'progress',
      header: 'Progress',
      size: 90,
      cell: ({ getValue }) => <span class="tabular-nums">{`${getValue<number>()}%`}</span>,
    },
  ]
}
