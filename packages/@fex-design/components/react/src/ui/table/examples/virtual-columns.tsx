import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/react/ui/table'
import { Table } from '@fex-design/react/ui/table'
import { ExampleFrame, type TablePerson, virtualData } from './_table-example-utils'

const COLS = 30
const COL_WIDTH = 140
const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  ...Array.from({ length: COLS }, (_, index) => ({
    id: `metric-${index}`,
    header: `Metric ${index + 1}`,
    accessorFn: (row: TablePerson) => (row.progress + index) % 100,
    size: COL_WIDTH,
  })),
]

export default function Example() {
  const table = useTable({
    data: virtualData.slice(0, 30),
    columns,
    getRowId: (row) => row.id,
  })
  return (
    <div className="w-full min-w-0 space-y-3">
      <ExampleFrame>
        <Table
          table={table}
          scroll={{ x: (COLS + 1) * COL_WIDTH, y: 320 }}
          virtual={{ columns: true }}
        />
      </ExampleFrame>
      <p className="text-xs text-muted-foreground">列虚拟要求列宽确定：每列宽度固定，共 31 列，总宽约 4340px。外层 scroll.x 撑出横向滚动，只渲染横向可视区间的列。</p>
    </div>
  )
}
