import { ExampleFrame, RenderTable, type TablePerson, rowNumberData } from './_table-example-utils'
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
import { Radio, RadioGroup } from '@fex-design/react/primitive/radio'
import {
  paginationJumperGroupClassName,
  paginationTotalClassName,
} from '@fex-design/components-styles/pagination'
import { createRowNumberColumn } from '@fex-design/react/primitive/table'

export function RowNumberExample() {
  const [scope, setScope] = useState<'page' | 'all'>('page')
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    // 序号列：默认当页从 1 重新数，`scope: 'all'` 跨页连续。
    createRowNumberColumn({ scope }),
    { accessorKey: 'name', header: 'Name', size: 190 },
    { accessorKey: 'department', header: 'Department', size: 150 },
    {
      accessorKey: 'status',
      header: 'Status',
      size: 110,
      cell: ({ getValue }) => <span className="capitalize">{getValue<string>()}</span>,
    },
  ]
  const table = useTable({
    data: rowNumberData,
    columns,
    getRowId: (row) => row.id,
    // 序号列由工厂提供（scope 切换），本例不传 rowNumber 组，避免自动插入第二列；客户端本地分页。
    pagination: {
      manualPagination: false,
      state: pagination,
      onPaginationChange: setPagination,
    },
  })
  return (
    <div className="w-full min-w-0 space-y-3">
      <RadioGroup
        orientation="horizontal"
        className="w-fit gap-3"
        value={scope}
        onChange={(value) => setScope(value as 'page' | 'all')}
      >
        <label className="inline-flex items-center gap-2 text-sm">
          <Radio value="page" />
          当页序号
        </label>
        <label className="inline-flex items-center gap-2 text-sm">
          <Radio value="all" />
          全量序号
        </label>
      </RadioGroup>
      <ExampleFrame>
        <RenderTable table={table} scroll={{ x: 560 }} />
      </ExampleFrame>
      <PaginationRoot
        total={rowNumberData.length}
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
      <p className="text-xs text-muted-foreground">createRowNumberColumn 默认表头「序号」、当页从 1 重新数；scope: 'all' 跨页连续。排序、筛选后都按当前显示顺序重排，编号不跟原始数据下标走。</p>
    </div>
  )
}
