/// <reference types="vue/jsx" />
import { Input } from '@fex-design/vue/ui/input'
import { defaultTableFeatures, type ColumnDef } from '@fex-design/vue/ui/table'
import type { TablePerson } from './_table-example-utils'

/** 全局筛选示例的列定义。 */
export function createGlobalFilterColumns(): ColumnDef<typeof defaultTableFeatures, TablePerson>[] {
  return [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'department', header: 'Department' },
    { accessorKey: 'status', header: 'Status' },
    { accessorKey: 'progress', header: 'Progress', cell: ({ getValue }) => `${getValue<number>()}%` },
  ]
}

/** 搜索框工具栏：用 JSX 表达，状态值由 SFC 以参数传入。 */
export function renderSearchToolbar(
  value: string,
  onChange: (payload: Event | string) => void,
) {
  return (
    <Input
      value={value}
      placeholder="搜索所有列…"
      class="max-w-xs"
      onChange={onChange}
    />
  )
}
