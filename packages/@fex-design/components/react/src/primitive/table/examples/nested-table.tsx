import { TableColGroup } from './_table-col-group'
import { ExampleFrame, nestedData, type GroupPerson } from './_table-example-utils'
import {
  defaultTableFeatures,
  getTableOrderedLeafColumns,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  getTableVisibleCells,
  useTable,
  type ColumnDef,
} from '@fex-design/react/primitive/table'

const EXPAND_COLUMN_ID = '__expand__'

const columns: ColumnDef<typeof defaultTableFeatures, GroupPerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  {
    accessorKey: 'progress',
    header: 'Progress',
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

export function NestedTableExample() {
  const table = useTable({
    data: nestedData,
    columns,
    getSubRows: (row) => row.children,
    getRowId: (row) => row.id,
    // 展开列由 useTable 自动插入到最前（沿用 __expand__ id 供 slice(1) 跳过）；展开本地计算。
    expanded: { id: EXPAND_COLUMN_ID },
    initialState: { expanded: { 'g-01': true } },
  })
  const rows = table.getRowModel().rows.filter((row) => row.depth === 0)
  const leafColumns = getTableOrderedLeafColumns(table)
  return (
    <ExampleFrame>
      <TableRoot>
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
          {rows.map((row) => {
            const expanded = row.getIsExpanded() && row.subRows.length > 0
            return (
              <TableRow key={row.id}>
                {getTableVisibleCells(table, row).map((cell: any) => {
                  // 展开列按钮与内嵌子表同行，靠顶部对齐。
                  if (cell.column.id === EXPAND_COLUMN_ID) {
                    return (
                      <TableCell key={cell.id} style={{ verticalAlign: 'top' }}>
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    )
                  }
                  // 与 UI 层一致：展开时 name cell 横跨所有数据列并在内部渲染子表，其余列隐藏。
                  if (expanded && cell.column.id !== 'name') return null
                  return (
                    <TableCell
                      key={cell.id}
                      colSpan={expanded ? columns.length : undefined}
                    >
                      <table.FlexRender cell={cell} />
                      {expanded && cell.column.id === 'name' ? (
                        <div className="mt-3 p-2">
                          <TableRoot scroll={{ x: 520 }}>
                            <TableColGroup columns={leafColumns.slice(1)} />
                            <TableHeader>
                              <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Department</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Progress</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {row.subRows.map((subRow) => (
                                <TableRow key={subRow.id}>
                                  {getTableVisibleCells(table, subRow)
                                    .slice(1)
                                    .map((cell: any) => (
                                      <TableCell key={cell.id}>
                                        <table.FlexRender cell={cell} />
                                      </TableCell>
                                    ))}
                                </TableRow>
                              ))}
                            </TableBody>
                          </TableRoot>
                        </div>
                      ) : null}
                    </TableCell>
                  )
                })}
              </TableRow>
            )
          })}
        </TableBody>
      </TableRoot>
    </ExampleFrame>
  )
}
