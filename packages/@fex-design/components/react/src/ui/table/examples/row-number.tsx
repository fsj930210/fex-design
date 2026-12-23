import { ExampleFrame, type TablePerson, rowNumberData } from './_table-example-utils'
import type { PaginationState } from '@fex-design/react/ui/table'
import { useState } from 'react'
import { Radio, RadioGroup } from '@fex-design/react/ui/radio'
import { createRowNumberColumn, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/react/ui/table'
import { Table } from '@fex-design/react/ui/table'

export default function Example() {
  const [scope, setScope] = useState<'page' | 'all'>('page')
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    createRowNumberColumn<typeof defaultTableFeatures, TablePerson>({ scope }),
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
    // 行号列用工厂列定制 scope，不走自动插入；分页本地计算且受控。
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
        <Table
          table={table}
          pagination={{
            total: rowNumberData.length,
            pageSizeOptions: [5, 10, 20],
            showSizeChanger: true,
            showTotal: true,
            showQuickJumper: true,
          }}
          scroll={{ x: 560 }}
        />
      </ExampleFrame>
      <p className="text-xs text-muted-foreground">createRowNumberColumn 默认表头「序号」、当页从 1 重新数；scope: 'all' 跨页连续。排序、筛选后都按当前显示顺序重排，编号不跟原始数据下标走。</p>
    </div>
  )
}
