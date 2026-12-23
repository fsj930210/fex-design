import { ExampleFrame, RenderTable, type TablePerson, paginationData } from './_table-example-utils'
import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/react/primitive/table'
import type { PaginationState } from '@fex-design/react/primitive/table'
import { useState } from 'react'
import {
  PaginationContent,
  PaginationEllipsis,
  PaginationNavigationButton,
  PaginationPageButton,
  PaginationPageSizeSelect,
  PaginationQuickJumper,
  PaginationRoot,
} from '@fex-design/react/primitive/pagination'
import {
  paginationJumperGroupClassName,
  paginationTotalClassName,
} from '@fex-design/components-styles/pagination'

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

export function PaginationExample() {
  // One state object drives both the table and the pagination bar, so the two can never disagree
  // about which page is showing. `pageIndex` is 0-based (TanStack), `page` is 1-based (pagination).
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const table = useTable({
    data: paginationData,
    columns,
    getRowId: (row) => row.id,
    // 客户端本地分页：关掉封装默认的 manualPagination。
    pagination: {
      manualPagination: false,
      state: pagination,
      onPaginationChange: setPagination,
    },
  })
  const total = paginationData.length
  return (
    <div className="w-full min-w-0 space-y-3">
      <ExampleFrame>
        <RenderTable table={table} scroll={{ x: 560 }} />
      </ExampleFrame>
      {/* `total` is the pre-pagination row count; the pages array is TanStack's own count. */}
      <PaginationRoot
        total={total}
        page={pagination.pageIndex + 1}
        pageSize={pagination.pageSize}
        onChange={(value) => setPagination({ pageIndex: value.page - 1, pageSize: value.pageSize })}
      >
        {(snapshot) => (
          <>
            <span
              data-slot="pagination-total"
              className={paginationTotalClassName}
            >
              {snapshot.labels.total(snapshot.total)}
            </span>
            <PaginationContent>
              <PaginationNavigationButton direction="prev" />
              {snapshot.pages.map((item) =>
                item.type === 'page' ? (
                  <PaginationPageButton key={item.key} page={item.page} />
                ) : (
                  <PaginationEllipsis key={item.key} />
                ),
              )}
              <PaginationNavigationButton direction="next" />
            </PaginationContent>
            <PaginationPageSizeSelect options={[5, 10, 20]} />
            <div data-slot="pagination-jumper" className={paginationJumperGroupClassName}>
              <span>{snapshot.labels.jumpPrefix}</span>
              <PaginationQuickJumper />
              <span>{snapshot.labels.jumpSuffix}</span>
            </div>
          </>
        )}
      </PaginationRoot>
    </div>
  )
}
