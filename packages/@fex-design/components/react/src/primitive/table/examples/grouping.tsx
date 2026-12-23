import { TableColGroup } from './_table-col-group'
import { ExampleFrame, type TablePerson, groupingData } from './_table-example-utils'
import {
  defaultTableFeatures,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  useTable,
  type ColumnDef,
} from '@fex-design/react/primitive/table'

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
    getRowId: (row) => row.id,
    // 分组与分组行的展开都本地计算：关掉封装默认的 manual*。
    // groupedColumnMode: false 阻止分组列被重排到最前，展开列才能稳定停在首列。
    grouping: { manualGrouping: false, groupedColumnMode: false },
    // 展开列由 useTable 自动插入到最前，无需手写 createExpandColumn。
    expanded: {},
    initialState: { grouping: ['department'], expanded: true },
  })
  const leafColumns = getTableOrderedLeafColumns(table)

  return (
    <ExampleFrame>
      <TableRoot className="min-w-[560px]">
        <TableColGroup columns={leafColumns} />
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => (
                <TableHead key={header.id} colSpan={header.colSpan}>
                  {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {getTableVisibleCells(table, row).map((cell: any) => (
                <TableCell key={cell.id}>
                  <table.FlexRender cell={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </TableRoot>
    </ExampleFrame>
  )
}
