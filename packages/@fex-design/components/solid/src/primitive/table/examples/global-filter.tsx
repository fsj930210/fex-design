import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/solid/primitive/table'
import { createSignal } from 'solid-js'
import { InputControl, InputRoot } from '@fex-design/solid/primitive/input'
import { ExampleFrame, filterData, RenderTable, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  {
    accessorKey: 'progress',
    header: 'Progress',
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

/** 全局筛选：一个搜索框驱动 table.setGlobalFilter，所有列共用同一份输入。 */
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
  return (
    <div class="w-full min-w-0 space-y-3">
      <ExampleFrame>
        <div class="mb-3 max-w-xs">
          <InputRoot value={value()} onChange={(next) => setValue(String(next))}>
            <InputControl placeholder="搜索所有列…" aria-label="全局筛选" />
          </InputRoot>
        </div>
        <RenderTable table={table} />
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">
        顶部输入框调用 <code>table.setGlobalFilter</code>，一次输入同时匹配全部四列。全局筛选与列筛选共用{' '}
        <code>manualFiltering</code>：本地演示设为 <code>false</code>，服务端模式由默认{' '}
        <code>true</code> 接管并把筛选条件经 <code>onColumnFiltersChange</code> 发出。
      </p>
    </div>
  )
}
