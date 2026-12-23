import { ExampleFrame, type TablePerson, groupingData } from './_table-example-utils'
import { Table, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/solid/ui/table'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  {
    accessorKey: 'department',
    header: 'Department',
    cell: ({ row, getValue }) =>
      row.getIsGrouped() ? (
        <span class="font-medium">
          {String(getValue())}
          <span class="ml-2 text-xs font-normal text-muted-foreground">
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
      row.getIsGrouped() ? null : <div class="pl-6">{row.original.name}</div>,
  },
  {
    accessorKey: 'progress',
    header: 'Progress',
    aggregationFn: 'mean',
    aggregatedCell: ({ getValue }) => (
      <span class="text-muted-foreground">平均 {Math.round(Number(getValue()))}</span>
    ),
    cell: ({ row }) => String(row.original.progress),
  },
]

export function GroupingExample() {
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: groupingData,
    columns,
    getRowId: (row) => row.id,
    // 分组与分组行的展开都本地计算：关掉封装默认的 manual*。
    // groupedColumnMode: false 阻止分组列被重排到最前，展开列才能稳定停在首列。
    grouping: { manualGrouping: false, groupedColumnMode: false },
    // 展开列由 useTable 自动插入到最前，无需手写 createExpandColumn。
    expanded: {},
    initialState: { grouping: ['department'], expanded: true },
  }))

  return (
    <ExampleFrame>
      <Table table={table} scroll={{ x: 560 }} />
    </ExampleFrame>
  )
}
