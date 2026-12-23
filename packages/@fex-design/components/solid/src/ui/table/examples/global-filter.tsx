import { Table, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/solid/ui/table'
import { createSignal } from 'solid-js'
import { Input } from '@fex-design/solid/ui/input'
import { ExampleFrame, filterData, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'progress', header: 'Progress', cell: ({ getValue }) => `${getValue<number>()}%` },
]

export function GlobalFilterExample() {
  const [value, setValue] = createSignal('')
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: filterData,
    columns,
    getRowId: (row) => row.id,
    // 全局筛选与列筛选共用 manualFiltering；这里要本地算，显式改回 false。
    columnFilters: { manualFiltering: false },
    globalFilter: { globalFilterFn: 'includesString', state: value() },
  }))
  const toolbar = (
    <Input
      value={value()}
      placeholder="搜索所有列…"
      onChange={(event) => setValue(event.currentTarget.value)}
      class="max-w-xs"
    />
  )
  return (
    <div class="w-full min-w-0 space-y-3">
      <ExampleFrame>
        <Table table={table} toolbar={toolbar} />
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">
        顶部输入框调用 <code>table.setGlobalFilter</code>，一次输入同时匹配全部四列。全局筛选与列筛选共用{' '}
        <code>manualFiltering</code>：本地演示设为 <code>false</code>，服务端模式由默认{' '}
        <code>true</code> 接管并把筛选条件经 <code>onColumnFiltersChange</code> 发出。
      </p>
    </div>
  )
}
