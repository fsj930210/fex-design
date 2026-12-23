import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/solid/primitive/table'
import type { TableDensity } from '@fex-design/core/table/density'
import { For } from 'solid-js'
import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

// 声明列宽：`size` 属于 column sizing feature（封装已预绑），列宽也由它提供 `column.getSize()`。
const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  { accessorKey: 'department', header: 'Department', size: 160 },
  { accessorKey: 'status', header: 'Status', size: 120 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 120,
    meta: { align: 'end' },
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

// 三档只改容器上的三个变量：行高、横向内边距、纵向内边距。`md` 就是默认值，
// 所以老表格不传 `density` 时和以前完全一致。
const densities: Array<{ value: TableDensity; label: string }> = [
  { value: 'sm', label: 'sm · 32px 行高' },
  { value: 'md', label: 'md · 40px 行高（默认）' },
  { value: 'lg', label: 'lg · 48px 行高' },
]

export function DensityExample() {
  const table = useTable<typeof defaultTableFeatures, TablePerson>({ data: people, columns, getRowId: (row) => row.id })
  return (
    <div class="w-full min-w-0 space-y-4">
      <p class="text-xs text-muted-foreground">
        <code>density</code> 一次改 <code>--table-row-height</code>、<code>--table-cell-padding-x</code>、<code>--table-cell-padding-y</code>
        ，列宽和列宽拖拽都不受影响；需要单独微调时仍可在容器上覆盖这三个变量。
      </p>
      <For each={densities}>
        {(item) => (
          <div class="space-y-2">
            <p class="text-xs font-medium text-muted-foreground">{item.label}</p>
            <ExampleFrame>
              <RenderTable table={table} density={item.value} />
            </ExampleFrame>
          </div>
        )}
      </For>
    </div>
  )
}
