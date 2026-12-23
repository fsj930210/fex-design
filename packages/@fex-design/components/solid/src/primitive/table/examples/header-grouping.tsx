import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/solid/primitive/table'
import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  {
    header: 'Identity',
    columns: [
      { accessorKey: 'name', header: 'Name' },
      { accessorKey: 'department', header: 'Department' },
    ],
  },
  {
    header: 'Work metrics',
    columns: [
      { accessorKey: 'status', header: 'Status' },
      { accessorKey: 'progress', header: 'Progress' },
    ],
  },
]

export function HeaderGroupingExample() {
  const table = useTable<typeof defaultTableFeatures, TablePerson>({ data: people, columns, getRowId: (row) => row.id })
  return (
    <ExampleFrame>
      <RenderTable table={table} />
    </ExampleFrame>
  )
}
