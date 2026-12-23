import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/react/ui/table'
import { Table } from '@fex-design/react/ui/table'
import { ExampleFrame, filterData, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'progress', header: 'Progress', cell: ({ getValue }) => `${getValue<number>()}%` },
]

export default function Example() {
  const table = useTable({
    data: filterData,
    columns,
    getRowId: (row) => row.id,
    // 分面数据来自本地过滤结果：关掉服务端默认。
    columnFilters: { manualFiltering: false },
  })
  const statusCounts = table.getColumn('status')!.getFacetedUniqueValues()
  const progressRange = table.getColumn('progress')!.getFacetedMinMaxValues()
  const toolbar = (
    <div className="flex flex-wrap gap-4 text-xs">
      <div>
        <span className="text-muted-foreground">Status 分面：</span>
        {[...statusCounts.entries()].map(([value, count]) => (
          <code key={String(value)} className="me-2">{String(value)} ({count})</code>
        ))}
      </div>
      <div>
        <span className="text-muted-foreground">Progress 区间：</span>
        <code>{progressRange ? `${progressRange[0]}–${progressRange[1]}` : '—'}</code>
      </div>
    </div>
  )
  return (
    <div className="w-full min-w-0 space-y-3">
      <ExampleFrame>
        <Table table={table} toolbar={toolbar} />
      </ExampleFrame>
      <p className="text-xs text-muted-foreground">
        分面派生模型基于其他列的筛选结果计算，所以计数会随筛选变化。客户端用{' '}
        <code>getFacetedUniqueValues</code> / <code>getFacetedMinMaxValues</code>；服务端模式把分面计数随筛选请求一并返回并写进{' '}
        <code>facetedUniqueValues</code> option。
      </p>
    </div>
  )
}
