import { ExampleFrame, RenderTable, type TablePerson, paginationData } from './_table-example-utils'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
  type PaginationState,
} from '@fex-design/solid/primitive/table'
import { createSignal } from 'solid-js'
import { TablePaginationBar } from './_table-pagination-bar'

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
  const total = paginationData.length
  return (
    <div class="w-full min-w-0 space-y-3">
      <ExampleFrame>
        <RenderTable table={table} scroll={{ x: 560 }} />
      </ExampleFrame>
      {/* `total` is the pre-pagination row count; the pages array is TanStack's own count. */}
      <TablePaginationBar
        total={total}
        pagination={pagination()}
        onPaginationChange={setPagination}
      />
    </div>
  )
}
