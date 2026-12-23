import { ExampleFrame, RenderTable, type TablePerson, rowNumberData } from './_table-example-utils'
import {
  createRowNumberColumn,
  defaultTableFeatures,
  useTable,
  type ColumnDef,
  type PaginationState,
} from '@fex-design/solid/primitive/table'
import { createMemo, createSignal } from 'solid-js'
import { Radio, RadioGroup } from '@fex-design/solid/primitive/radio'
import { TablePaginationBar } from './_table-pagination-bar'

export function RowNumberExample() {
  const [scope, setScope] = createSignal<'page' | 'all'>('page')
  const [pagination, setPagination] = createSignal<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const columns = createMemo<ColumnDef<typeof defaultTableFeatures, TablePerson>[]>(() => [
    // 序号列：默认当页从 1 重新数，`scope: 'all'` 跨页连续。
    createRowNumberColumn({ scope: scope() }),
    { accessorKey: 'name', header: 'Name', size: 190 },
    { accessorKey: 'department', header: 'Department', size: 150 },
    {
      accessorKey: 'status',
      header: 'Status',
      size: 110,
      cell: ({ getValue }) => <span class="capitalize">{getValue<string>()}</span>,
    },
  ])
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: rowNumberData,
    columns: columns(),
    getRowId: (row) => row.id,
    // 序号列由工厂提供（scope 切换），本例不传 rowNumber 组，避免自动插入第二列；客户端本地分页。
    pagination: {
      manualPagination: false,
      state: pagination(),
      onPaginationChange: setPagination,
    },
  }))
  return (
    <div class="w-full min-w-0 space-y-3">
      <RadioGroup
        orientation="horizontal"
        class="w-fit gap-3"
        value={scope()}
        onChange={(value) => setScope(value as 'page' | 'all')}
      >
        <label class="inline-flex items-center gap-2 text-sm">
          <Radio value="page" />
          当页序号
        </label>
        <label class="inline-flex items-center gap-2 text-sm">
          <Radio value="all" />
          全量序号
        </label>
      </RadioGroup>
      <ExampleFrame>
        <RenderTable table={table} scroll={{ x: 560 }} />
      </ExampleFrame>
      <TablePaginationBar
        total={rowNumberData.length}
        pagination={pagination()}
        onPaginationChange={setPagination}
      />
      <p class="text-xs text-muted-foreground">createRowNumberColumn 默认表头「序号」、当页从 1 重新数；scope: 'all' 跨页连续。排序、筛选后都按当前显示顺序重排，编号不跟原始数据下标走。</p>
    </div>
  )
}
