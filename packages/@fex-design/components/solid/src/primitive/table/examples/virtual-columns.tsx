import { ExampleFrame, type TablePerson, virtualData } from './_table-example-utils'
import { For, Show, createMemo } from 'solid-js'
import {
  defaultTableFeatures,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  TableCell,
  TableColumnVirtualizer,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  TableVirtualBody,
  useTable,
  type ColumnDef,
} from '@fex-design/solid/primitive/table'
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
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: virtualData.slice(0, 30),
    columns,
    getRowId: (row) => row.id,
  }))
  const leafColumns = createMemo(() => getTableOrderedLeafColumns(table as any))
  const headerGroups = () => table.getHeaderGroups()
  const tableRows = () => table.getRowModel().rows
  const FlexRender = table.FlexRender
  const headerIndex = (header: any) =>
    leafColumns().findIndex((column: any) => column.id === header.column?.id)
  const cells = (row: any, start: number, end: number) =>
    getTableVisibleCells(table as any, row).slice(start, end)
  return (
    <div class="w-full min-w-0 space-y-3">
      <ExampleFrame>
        <TableRoot scroll={{ x: (COLS + 1) * COL_WIDTH, y: 320 }}>
          <TableColumnVirtualizer
            widths={leafColumns().map(
              (column: any) => column.getSize?.() ?? column.columnDef?.size ?? 150,
            )}
          >
            {(window) => {
              const colWindow = () => (window().virtualized ? window() : undefined)
              return (
                <>
                  <TableColGroup columns={leafColumns()} columnWindow={colWindow()} />
                  <TableHeader>
                    <For each={headerGroups()}>
                      {(headerGroup) => (
                        <TableRow>
                          <Show when={(colWindow()?.leadingWidth ?? 0) > 0}>
                            <TableHead
                              aria-hidden="true"
                              style={{ width: `${colWindow()?.leadingWidth}px`, padding: 0 }}
                            />
                          </Show>
                          <For
                            each={headerGroup.headers.filter((header: any) => {
                              const index = headerIndex(header)
                              return !colWindow() || (index >= colWindow()!.start && index < colWindow()!.end)
                            })}
                          >
                            {(header) => (
                              <TableHead colSpan={header.colSpan}>
                                <Show when={!header.isPlaceholder}>
                                  <FlexRender header={header} />
                                </Show>
                              </TableHead>
                            )}
                          </For>
                          <Show when={(colWindow()?.trailingWidth ?? 0) > 0}>
                            <TableHead
                              aria-hidden="true"
                              style={{ width: `${colWindow()?.trailingWidth}px`, padding: 0 }}
                            />
                          </Show>
                        </TableRow>
                      )}
                    </For>
                  </TableHeader>
                  <TableVirtualBody
                    items={tableRows()}
                    columnCount={leafColumns().length}
                    getItemKey={(_, row) => row.id}
                  >
                    {(row) => {
                      const start = () => colWindow()?.start ?? 0
                      const end = () => colWindow()?.end ?? leafColumns().length
                      return (
                        <TableRow>
                          <Show when={(colWindow()?.leadingWidth ?? 0) > 0}>
                            <TableCell
                              aria-hidden="true"
                              style={{ width: `${colWindow()?.leadingWidth}px`, padding: 0 }}
                            />
                          </Show>
                          <For each={cells(row, start(), end())}>
                            {(cell: any) => (
                              <TableCell>
                                <FlexRender cell={cell} />
                              </TableCell>
                            )}
                          </For>
                          <Show when={(colWindow()?.trailingWidth ?? 0) > 0}>
                            <TableCell
                              aria-hidden="true"
                              style={{ width: `${colWindow()?.trailingWidth}px`, padding: 0 }}
                            />
                          </Show>
                        </TableRow>
                      )
                    }}
                  </TableVirtualBody>
                </>
              )
            }}
          </TableColumnVirtualizer>
        </TableRoot>
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">列虚拟要求列宽确定：每列宽度固定，共 31 列，总宽约 4340px。外层 scroll.x 撑出横向滚动，只渲染横向可视区间的列。</p>
    </div>
  )
}
