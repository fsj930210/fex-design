import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/react/primitive/table'
import {
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  TableBody,
  TableCell,
  TableColumnVirtualizer,
  TableHeader,
  TableHead,
  TableRoot,
  TableRow,
  TableVirtualBody,
} from '@fex-design/react/primitive/table'
import { ExampleFrame, type TablePerson, virtualData } from './_table-example-utils'
import { TableColGroup } from './_table-col-group'

// 列宽来自 column sizing feature（封装已预绑，`size` 的类型和 `column.getSize()` 都由它提供）。
const COLS = 30
const COL_WIDTH = 140
const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  ...Array.from({ length: COLS }, (_, index) => ({
    id: `metric-${index}`,
    header: `Metric ${index + 1}`,
    accessorFn: (row: TablePerson) => (row.progress + index) % 100,
    size: COL_WIDTH,
  })),
]

/** 列虚拟的前提：每列宽度确定。这里 30 个指标列各 140px，横向滚动浏览。 */
export default function Example() {
  const table = useTable({
    data: virtualData.slice(0, 30),
    columns,
    getRowId: (row) => row.id,
  })
  const leafColumns = getTableOrderedLeafColumns(table)
  const headerGroups = table.getHeaderGroups()
  const rows = table.getRowModel().rows
  const widths = leafColumns.map(
    (column: any) => column.getSize?.() ?? column.columnDef?.size ?? 150,
  )
  const headerColumnIndex = (header: any) =>
    leafColumns.findIndex((column: any) => column.id === header.column?.id)
  return (
    <div className="w-full min-w-0 space-y-3">
      <ExampleFrame>
        <TableRoot scroll={{ x: (COLS + 1) * COL_WIDTH, y: 320 }}>
          <TableColumnVirtualizer widths={widths}>
            {(columnWindow) => {
              const window = columnWindow.virtualized ? columnWindow : undefined
              return (
                <>
                  <TableColGroup columns={leafColumns} columnWindow={window} />
                  <TableHeader>
                    {headerGroups.map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {window && window.leadingWidth > 0 ? (
                          <TableHead aria-hidden="true" style={{ width: window.leadingWidth, padding: 0 }} />
                        ) : null}
                        {headerGroup.headers
                          .filter((header) => {
                            if (!window) return true
                            const index = headerColumnIndex(header)
                            return index >= window.start && index < window.end
                          })
                          .map((header) => (
                            <TableHead key={header.id} colSpan={header.colSpan}>
                              {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                            </TableHead>
                          ))}
                        {window && window.trailingWidth > 0 ? (
                          <TableHead aria-hidden="true" style={{ width: window.trailingWidth, padding: 0 }} />
                        ) : null}
                      </TableRow>
                    ))}
                  </TableHeader>
                  <TableVirtualBody items={rows} columnCount={leafColumns.length} getItemKey={(_, row) => row.id}>
                    {(row) => (
                      <TableRow key={row.id}>
                        {window && window.leadingWidth > 0 ? (
                          <TableCell aria-hidden="true" style={{ width: window.leadingWidth, padding: 0 }} />
                        ) : null}
                        {(window
                          ? getTableVisibleCells(table, row).slice(window.start, window.end)
                          : getTableVisibleCells(table, row)
                        ).map((cell: any) => (
                          <TableCell key={cell.id}>
                            <table.FlexRender cell={cell} />
                          </TableCell>
                        ))}
                        {window && window.trailingWidth > 0 ? (
                          <TableCell aria-hidden="true" style={{ width: window.trailingWidth, padding: 0 }} />
                        ) : null}
                      </TableRow>
                    )}
                  </TableVirtualBody>
                </>
              )
            }}
          </TableColumnVirtualizer>
        </TableRoot>
      </ExampleFrame>
      <p className="text-xs text-muted-foreground">列虚拟要求列宽确定：每列宽度固定，共 31 列，总宽约 4340px。外层 scroll.x 撑出横向滚动，只渲染横向可视区间的列。</p>
    </div>
  )
}
