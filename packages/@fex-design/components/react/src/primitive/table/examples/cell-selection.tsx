import { ExampleFrame, filterData, type TablePerson } from './_table-example-utils'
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
import { TableColGroup } from './_table-col-group'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'progress', header: 'Progress', cell: ({ getValue }) => `${getValue<number>()}%` },
]

/** 单元格选区：cell.getIsSelected() 只读选区状态，选中/复制等交互由用户按需实现。 */
export function CellSelectionExample() {
  const table = useTable({
    data: filterData,
    columns,
    getRowId: (row) => row.id,
    // initialState 给一块初始选区，点击/拖拽后由 feature 的 atom 接管，高亮跟着选择走。
    initialState: {
      cellSelection: [
        {
          anchorColumnId: 'department',
          anchorRowId: 'f-02',
          focusColumnId: 'status',
          focusRowId: 'f-03',
        },
      ],
    },
  })
  const leafColumns = getTableOrderedLeafColumns(table)
  const headerGroups = table.getHeaderGroups()
  return (
    <div className="w-full min-w-0 space-y-3">
      <ExampleFrame>
        <TableRoot>
          <TableColGroup columns={leafColumns} />
          <TableHeader>
            {headerGroups.map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>{header.isPlaceholder ? null : <table.FlexRender header={header} />}</TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {getTableVisibleCells(table, row).map((cell: any) => (
                  <TableCell
                    key={cell.id}
                    data-selected={cell.getIsSelected?.() ? '' : undefined}
                    className="data-[selected]:bg-primary/25 data-[selected]:ring-1 data-[selected]:ring-inset data-[selected]:ring-primary/50"
                    onMouseDown={cell.getSelectionStartHandler?.()}
                    onMouseEnter={cell.getSelectionExtendHandler?.()}
                  >
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </TableRoot>
      </ExampleFrame>
      <p className="text-xs text-muted-foreground">
        点击单元格选中，按住拖动框选，Shift 扩选、Ctrl/Cmd 加选。<code>cellSelectionFeature</code> 提供
        <code> cell.getIsSelected()</code> 与 <code>table.getSelectedCellRangesData()</code>，选择状态由 feature 管理，按需读取。
      </p>
    </div>
  )
}
