import { ExampleFrame, type TablePerson, rowNumberData } from './_table-example-utils'
import {
  Table,
  createRowNumberColumn,
  defaultTableFeatures,
  useTable,
  type ColumnDef,
  type PaginationState,
} from '@fex-design/solid/ui/table'
import { createSignal } from 'solid-js'
import { Radio, RadioGroup } from '@fex-design/solid/ui/radio'

export function RowNumberExample() {
  const [scope, setScope] = createSignal<'page' | 'all'>('page')
  const [pagination, setPagination] = createSignal<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const columns = (): ColumnDef<typeof defaultTableFeatures, TablePerson>[] => [
    createRowNumberColumn<typeof defaultTableFeatures, TablePerson>({ scope: scope() }),
    { accessorKey: 'name', header: 'Name', size: 190 },
    { accessorKey: 'department', header: 'Department', size: 150 },
    {
      accessorKey: 'status',
      header: 'Status',
      size: 110,
      cell: ({ getValue }) => <span class="capitalize">{getValue<string>()}</span>,
    },
  ]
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
      <p class="text-xs text-muted-foreground">createRowNumberColumn 默认表头「序号」、当页从 1 重新数；scope: 'all' 跨页连续。排序、筛选后都按当前显示顺序重排，编号不跟原始数据下标走。</p>
    </div>
  )
}
