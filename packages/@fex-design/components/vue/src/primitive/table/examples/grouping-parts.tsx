/// <reference types="vue/jsx" />
import { defaultTableFeatures, type ColumnDef } from '@fex-design/vue/primitive/table'
import type { TablePerson } from './_table-example-utils'

/** 分组示例的列定义：分组名、子行名与聚合值用 JSX 表达。 */
export function createGroupingColumns(): ColumnDef<typeof defaultTableFeatures, TablePerson>[] {
  return [
    {
      accessorKey: 'department',
      header: 'Department',
      cell: ({ row, getValue }) => {
        if (!row.getIsGrouped()) return null
        return (
          <span class="font-medium">
            {String(getValue())}
            <span class="ml-2 text-xs font-normal text-muted-foreground">
              {`${row.subRows.length} 条`}
            </span>
          </span>
        )
      },
    },
    {
      accessorKey: 'name',
      header: 'Name',
      enableGrouping: false,
      cell: ({ row }) => (row.getIsGrouped() ? null : <div class="pl-6">{row.original.name}</div>),
    },
    {
      accessorKey: 'progress',
      header: 'Progress',
      aggregationFn: 'mean',
      aggregatedCell: ({ getValue }) => (
        <span class="text-muted-foreground">{`平均 ${Math.round(Number(getValue()))}`}</span>
      ),
      cell: ({ row }) => String(row.original.progress),
    },
  ]
}
