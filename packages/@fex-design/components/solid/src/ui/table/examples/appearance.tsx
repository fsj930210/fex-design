import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/solid/ui/table'
import { Table } from '@fex-design/solid/ui/table'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'

// 声明列宽：`size` 属于 column sizing feature（封装已预绑），列宽也由它提供 `column.getSize()`。
// 对齐写在列的 `meta.align` 上，表头与单元格一起生效；单个格子特例用 `TableCell align`。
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
  const table = useTable<typeof defaultTableFeatures, TablePerson>({ data: people, columns, getRowId: (row) => row.id })
  return (
    <div class="w-full min-w-0 space-y-4">
      <div class="space-y-2">
        <p class="text-xs text-muted-foreground">
          <code>meta.align</code> 取 <code>start</code> / <code>center</code> / <code>end</code>
          （逻辑方向，RTL 下自动镜像）：文本列左对齐、状态居中、数字右对齐，表头跟随同一列。
        </p>
        <ExampleFrame>
          <Table table={table} border />
        </ExampleFrame>
      </div>
      <div class="space-y-2">
        <p class="text-xs text-muted-foreground">
          <code>hoverable={'{false}'}</code> 关掉行 hover 底色；选中行（
          <code>data-state=selected</code>）与展开行的底色仍然保留，因为只是把 hover
          用的那个变量置空。
        </p>
        <ExampleFrame>
          <Table table={table} border hoverable={false} />
        </ExampleFrame>
      </div>
    </div>
  )
}
