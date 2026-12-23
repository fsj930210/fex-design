import { Table, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/solid/ui/table'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'

export function HeaderGroupingExample() {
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
  const table = useTable<typeof defaultTableFeatures, TablePerson>({ data: people, columns, getRowId: (row) => row.id })
  return (
    <ExampleFrame>
      <Table table={table} />
    </ExampleFrame>
  )
}
