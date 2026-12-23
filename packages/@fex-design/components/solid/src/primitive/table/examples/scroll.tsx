import { ExampleFrame, RenderTable, scrollData, type ScrollRow } from './_table-example-utils'
import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/solid/primitive/table'

const columns: ColumnDef<typeof defaultTableFeatures, ScrollRow>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  { accessorKey: 'department', header: 'Department', size: 170 },
  { accessorKey: 'role', header: 'Role', size: 180 },
  { accessorKey: 'email', header: 'Email', size: 240 },
  { accessorKey: 'location', header: 'Location', size: 160 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 160,
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
  { accessorKey: 'phone', header: 'Phone', size: 190 },
  { accessorKey: 'manager', header: 'Manager', size: 200 },
  { accessorKey: 'started', header: 'Started', size: 150 },
]

export function ScrollExample() {
  const table = useTable<typeof defaultTableFeatures, ScrollRow>({
    data: scrollData,
    columns,
    getRowId: (row) => row.id,
  })
  return (
    <ExampleFrame>
      <RenderTable table={table} scroll={{ x: 1650, y: 240 }} />
      <p class="mt-2 text-xs text-muted-foreground">
        `scroll.y` 限制滚动区高度，表头吸顶；`scroll.x`
        小于列宽合计时横向滚动，两个方向共用一套滚动条。
      </p>
    </ExampleFrame>
  )
}
