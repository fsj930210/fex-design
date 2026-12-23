/// <reference types="vue/jsx" />
import { defaultTableFeatures, type ColumnDef } from '@fex-design/vue/ui/table'
import type { TablePerson } from './_table-example-utils'

/** 分面示例的列定义（无自定义渲染，集中到一处便于对照）。 */
export function createFacetColumns(): ColumnDef<typeof defaultTableFeatures, TablePerson>[] {
  return [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'department', header: 'Department' },
    { accessorKey: 'status', header: 'Status' },
    { accessorKey: 'progress', header: 'Progress', cell: ({ getValue }) => `${getValue<number>()}%` },
  ]
}

/** 分面工具栏：读取表的分面结果并用 JSX 表达，SFC 只把 table 交给它。 */
export function renderFacetToolbar(table: any) {
  const statusCounts = table.getColumn('status')!.getFacetedUniqueValues()
  const progressRange = table.getColumn('progress')!.getFacetedMinMaxValues()
  return (
    <div class="flex flex-wrap gap-4 text-xs">
      <div>
        <span class="text-muted-foreground">Status 分面：</span>{[...statusCounts.entries()].map(([value, count]) => (
          <code key={String(value)} class="me-2">{`${String(value)} (${count})`}</code>
        ))}
      </div>
      <div>
        <span class="text-muted-foreground">Progress 区间：</span><code>{progressRange ? `${progressRange[0]}–${progressRange[1]}` : '—'}</code>
      </div>
    </div>
  )
}
