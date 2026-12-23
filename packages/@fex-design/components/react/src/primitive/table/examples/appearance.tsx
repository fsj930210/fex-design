import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/react/primitive/table'
import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

// 声明列宽：`size` 属于 column sizing feature（封装已预绑），列宽也由它提供 `column.getSize()`。
const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200, meta: { align: 'start' } },
  { accessorKey: 'department', header: 'Department', size: 160 },
  { accessorKey: 'status', header: 'Status', size: 120, meta: { align: 'center' } },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 120,
    meta: { align: 'end' },
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

export function AppearanceExample() {
  const table = useTable({ data: people, columns, getRowId: (row) => row.id })
  return (
    <div className="w-full min-w-0 space-y-4">
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">
          <code>meta.align</code> 取 <code>start</code> / <code>center</code> / <code>end</code>
          （逻辑方向，RTL 下自动镜像）：文本列左对齐、状态居中、数字右对齐，表头跟随同一列。
        </p>
        <ExampleFrame>
          <RenderTable table={table} border />
        </ExampleFrame>
      </div>
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">
          <code>hoverable={'{false}'}</code> 关掉行 hover 底色；选中行（
          <code>data-state=selected</code>）与展开行的底色仍然保留，因为只是把 hover
          用的那个变量置空。
        </p>
        <ExampleFrame>
          <RenderTable table={table} border hoverable={false} />
        </ExampleFrame>
      </div>
    </div>
  )
}
