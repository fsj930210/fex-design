import { Table, TableColumnsPanel, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/solid/ui/table'
import { ExampleFrame, managedPeople, type ManagedPerson } from './_table-example-utils'

export function VisibilityExample() {
  const columns: ColumnDef<typeof defaultTableFeatures, ManagedPerson>[] = [
    {
      header: 'Identity',
      columns: [
        { accessorKey: 'name', header: 'Name' },
        { accessorKey: 'role', header: 'Role' },
        { accessorKey: 'email', header: 'Email' },
      ],
    },
    {
      header: 'Organization',
      columns: [
        { accessorKey: 'department', header: 'Department' },
        { accessorKey: 'location', header: 'Location' },
      ],
    },
    {
      header: 'Work',
      columns: [
        { accessorKey: 'status', header: 'Status' },
        { accessorKey: 'progress', header: 'Progress' },
      ],
    },
  ]
  const table = useTable<typeof defaultTableFeatures, ManagedPerson>({
    data: managedPeople,
    columns,
    getRowId: (row) => row.id,
  })
  return (
    <div class="space-y-2">
      <TableColumnsPanel
        table={table}
        trigger="Visible columns"
        title="Visible columns"
        enableReorder={false}
        showHandle={false}
      />
      <ExampleFrame>
        <Table table={table} scroll={{ x: 880 }} />
      </ExampleFrame>
    </div>
  )
}
