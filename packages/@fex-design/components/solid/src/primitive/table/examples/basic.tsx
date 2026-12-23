import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/solid/primitive/table'
import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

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

export function BasicExample() {
  // 封装 useTable：features 全量预绑、manual* 默认 true（服务端默认），纯渲染场景一行配置。
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: people,
    columns,
    getRowId: (row) => row.id,
  }))
  return (
    <ExampleFrame>
      <RenderTable table={table} />
    </ExampleFrame>
  )
}
