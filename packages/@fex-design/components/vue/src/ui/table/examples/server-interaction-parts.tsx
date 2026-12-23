/// <reference types="vue/jsx" />
import {
  TableColumnFilterPanel,
  TableColumnSortButton,
  defaultTableFeatures,
  type ColumnDef,
} from '@fex-design/vue/ui/table'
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
