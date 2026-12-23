import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/solid/primitive/table'
import { TableColumnsPanel } from '@fex-design/solid/primitive/table'
import {
  ExampleFrame,
  managedPeople,
  RenderTable,
  type ManagedPerson,
} from './_table-example-utils'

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

export function VisibilityExample() {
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
        <RenderTable table={table} scroll={{ x: 880 }} />
      </ExampleFrame>
    </div>
  )
}
