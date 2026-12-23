import { ExampleFrame, type TablePerson, virtualData, virtualRowCount } from './_table-example-utils'
import {
  Table,
  defaultTableFeatures,
  useTable,
  type ColumnDef,
  type TableHandle,
} from '@fex-design/solid/ui/table'
import { Button } from '@fex-design/solid/ui/button'

const ROW_HEIGHT = 40

export function VirtualExample() {
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: 'Name', size: 240 },
    { accessorKey: 'department', header: 'Department', size: 200 },
    { accessorKey: 'status', header: 'Status', size: 160 },
    { accessorKey: 'progress', header: 'Progress', size: 160 },
  ]
  // 虚拟化用 scroll.y 设定视口高度；定位通过组件 ref 暴露的 TableHandle。
  const table = useTable<typeof defaultTableFeatures, TablePerson>({
    data: virtualData,
    columns,
    getRowId: (row) => row.id,
  })
  let tableHandle: TableHandle | undefined
  const scrollToRow = (index: number) =>
    tableHandle?.scrollTo({ top: index * ROW_HEIGHT, behavior: 'smooth' })
  return (
    <div class="w-full min-w-0 space-y-3">
      <Button variant="outlined" onClick={() => scrollToRow(500)}>
        滚到第 500 行
      </Button>
      <ExampleFrame>
        <Table
          ref={(handle: TableHandle) => {
            tableHandle = handle
          }}
          table={table}
          virtual
          scroll={{ y: 320 }}
        />
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">
        {virtualRowCount} 行数据，DOM 里只有可视区间的行：<code>virtual</code> 让表体交给 TanStack Virtual
        计算可视区间，未渲染的行由上下占位撑出高度，列宽、表头吸附、pinned
        单元格都还是原生表格布局。 定位某一行用组件 <code>ref</code> 暴露的{' '}
        <code>TableHandle.scrollTo</code>，不接触内部视口。
      </p>
    </div>
  )
}
