import { ExampleFrame, type TablePerson, groupingData } from './_table-example-utils'
import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/react/ui/table'
import { Table } from '@fex-design/react/ui/table'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  {
    accessorKey: 'department',
    header: 'Department',
    cell: ({ row, getValue }) =>
      row.getIsGrouped() ? (
        <span className="font-medium">
          {String(getValue())}
          <span className="ml-2 text-xs font-normal text-muted-foreground">
            {row.subRows.length} 条
          </span>
        </span>
      ) : null,
  },
  {
    accessorKey: 'name',
    header: 'Name',
    enableGrouping: false,
    cell: ({ row }) =>
      row.getIsGrouped() ? null : <div className="pl-6">{row.original.name}</div>,
  },
  {
    accessorKey: 'progress',
    header: 'Progress',
    aggregationFn: 'mean',
    aggregatedCell: ({ getValue }) => (
      <span className="text-muted-foreground">平均 {Math.round(Number(getValue()))}</span>
    ),
    cell: ({ row }) => String(row.original.progress),
  },
]

export function GroupingExample() {
  const table = useTable({
    data: groupingData,
    columns,
    // 分组与展开都在本地计算；mean 等聚合函数已由默认 features 注册。
    // groupedColumnMode: false 阻止分组列被重排到最前，展开列才能稳定停在首列。
    grouping: { manualGrouping: false, groupedColumnMode: false },
    // 展开列由 useTable 自动插入到最前，无需手写 createExpandColumn。
    expanded: {},
    getRowId: (row) => row.id,
    initialState: { grouping: ['department'], expanded: true },
  })

  return (
    <ExampleFrame>
      <Table table={table} scroll={{ x: 560 }} />
    </ExampleFrame>
  )
}
