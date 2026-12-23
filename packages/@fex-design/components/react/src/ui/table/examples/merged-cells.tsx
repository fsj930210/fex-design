import { ExampleFrame, mergedData, type MergedRow } from './_table-example-utils'
import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/react/ui/table'
import { Table } from '@fex-design/react/ui/table'

const columns: ColumnDef<typeof defaultTableFeatures, MergedRow>[] = [
  {
    id: 'name-group',
    header: 'Name',
    meta: { span: { rowSpan: 2 } },
    columns: [{ accessorKey: 'name', header: '', meta: { span: { hidden: true } } }],
  },
  {
    id: 'contact-group',
    header: 'Contact',
    columns: [
      { accessorKey: 'email', header: 'Email', meta: { ellipsis: true } },
      { accessorKey: 'phone', header: 'Phone' },
    ],
  },
  {
    id: 'status-group',
    header: 'Status',
    meta: { span: { rowSpan: 2 } },
    columns: [{ accessorKey: 'status', header: '', meta: { span: { hidden: true } } }],
  },
]

export function MergedCellsExample() {
  const table = useTable({ data: mergedData, columns })
  return (
    <ExampleFrame>
      <Table
        table={table}
        scroll={{ x: 560 }}
        border
        striped
        onCell={(cell) => {
          const row = cell.row.original
          if ((cell.column.id === 'name' || cell.column.id === 'status') && row.span2)
            return { rowSpan: 2 }
          if ((cell.column.id === 'name' || cell.column.id === 'status') && row.covered)
            return { hidden: true }
          return undefined
        }}
      />
    </ExampleFrame>
  )
}
