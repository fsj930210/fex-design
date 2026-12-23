import { ExampleFrame, type TablePerson, paginationData } from './_table-example-utils'
import {
  Table,
  defaultTableFeatures,
  useTable,
  type ColumnDef,
  type PaginationState,
} from '@fex-design/solid/ui/table'
import { createSignal } from 'solid-js'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  { accessorKey: 'department', header: 'Department', size: 150 },
  {
    accessorKey: 'status',
    header: 'Status',
    size: 110,
    cell: ({ getValue }) => <span class="capitalize">{getValue<string>()}</span>,
  },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 90,
    cell: ({ getValue }) => <span class="tabular-nums">{getValue<number>()}%</span>,
  },
]

export function PaginationExample() {
  // One state object drives both the table and the pagination bar, so the two can never disagree
  // about which page is showing. `pageIndex` is 0-based (TanStack), `page` is 1-based (pagination).
  const [pagination, setPagination] = createSignal<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: paginationData,
    columns,
    getRowId: (row) => row.id,
    // 客户端本地分页：关掉封装默认的 manualPagination。
    pagination: {
      manualPagination: false,
      state: pagination(),
      onPaginationChange: setPagination,
    },
  }))
  return (
    <ExampleFrame>
      <Table
        table={table}
        pagination={{
          total: paginationData.length,
          pageSizeOptions: [5, 10, 20],
          showSizeChanger: true,
          showTotal: true,
          showQuickJumper: true,
        }}
        scroll={{ x: 560 }}
      />
    </ExampleFrame>
  )
}
