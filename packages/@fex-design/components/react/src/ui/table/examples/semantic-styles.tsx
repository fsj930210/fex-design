import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/react/ui/table'
import { Table, type TableClassNames, type TableStyles } from '@fex-design/react/ui/table'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'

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

// classNames 按语义部件挂类名，styles 按同一组部件挂原生样式；两者与 border/striped 等外观开关叠加。
const classNames: TableClassNames = {
  container: 'rounded-xl border border-violet-200 overflow-hidden',
  head: 'text-violet-800',
  headerRow: 'bg-violet-50',
  row: 'even:bg-violet-50/50',
  cell: 'font-medium',
}

const styles: TableStyles = {
  table: { letterSpacing: '0.01em' },
  head: { color: '#6d28d9' },
  row: { transition: 'background-color 120ms ease' },
}

export default function Example() {
  const table = useTable({ data: people, columns, getRowId: (row) => row.id })
  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">classNames 覆盖结构部件</p>
        <ExampleFrame>
          <Table table={table} border classNames={classNames} />
        </ExampleFrame>
      </div>
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">styles 覆盖原生样式</p>
        <ExampleFrame>
          <Table table={table} border styles={styles} />
        </ExampleFrame>
      </div>
    </div>
  )
}
