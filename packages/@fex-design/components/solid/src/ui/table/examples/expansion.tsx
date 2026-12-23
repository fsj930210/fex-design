import { ExampleFrame, expandTreeData, type TreePerson } from './_table-example-utils'
import { Table, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/solid/ui/table'

const columns: ColumnDef<typeof defaultTableFeatures, TreePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
]

export function ExpansionExample() {
  const table = useTable<typeof defaultTableFeatures, TreePerson>(() => ({
    data: expandTreeData,
    columns,
    getSubRows: (row) => row.children,
    getRowId: (row) => row.id,
    // 展开列自动插入（size: 60）；子行缩进内置；展开状态本地计算。
    expanded: { size: 60 },
    initialState: { expanded: { 'p-01': true, 'p-01-b': true } },
  }))
  return (
    <div class="w-full min-w-0 space-y-3">
      <p class="text-xs text-muted-foreground">子行按 row.depth 逐层缩进 20px（expanded.indent 内置，默认 20，传 false 关闭）：展开按钮列与 Name 列一起右移，Department 保持对齐；开启后需给展开列留足宽度。</p>
      <ExampleFrame>
        <Table table={table} />
      </ExampleFrame>
    </div>
  )
}
