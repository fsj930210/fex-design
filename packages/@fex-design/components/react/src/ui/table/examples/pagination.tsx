import { ExampleFrame, type TablePerson, paginationData } from './_table-example-utils'
import type { PaginationState } from '@fex-design/react/ui/table'
import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/react/ui/table'
import { useState } from 'react'
import { Table } from '@fex-design/react/ui/table'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  { accessorKey: 'department', header: 'Department', size: 150 },
  {
    accessorKey: 'status',
    header: 'Status',
    size: 110,
    cell: ({ getValue }) => <span className="capitalize">{getValue<string>()}</span>,
  },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 90,
    cell: ({ getValue }) => <span className="tabular-nums">{getValue<number>()}%</span>,
  },
]

export default function Example() {
  // One state object drives both the table and the pagination bar, so the two can never disagree
  // about which page is showing. `pageIndex` is 0-based (TanStack), `page` is 1-based (pagination).
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const table = useTable({
    data: paginationData,
    columns,
    // 分页受控并本地计算：切片与回调归 pagination 组。
    pagination: {
      manualPagination: false,
      state: pagination,
      onPaginationChange: setPagination,
    },
    getRowId: (row) => row.id,
  })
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
