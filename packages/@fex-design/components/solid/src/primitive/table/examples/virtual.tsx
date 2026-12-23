import { ExampleFrame, type TablePerson, virtualData, virtualRowCount } from './_table-example-utils'
import { Button } from '@fex-design/solid/primitive/button'
import { For, Show, createMemo } from 'solid-js'
import {
  defaultTableFeatures,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  TableVirtualBody,
  useTable,
  type ColumnDef,
  type TableVirtualBodyHandle,
} from '@fex-design/solid/primitive/table'
import { TableColGroup } from './_table-col-group'

export function VirtualExample() {
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: 'Name', size: 240 },
    { accessorKey: 'department', header: 'Department', size: 200 },
    { accessorKey: 'status', header: 'Status', size: 160 },
    { accessorKey: 'progress', header: 'Progress', size: 160 },
  ]
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: virtualData,
    columns,
    getRowId: (row) => row.id,
  }))
  let virtualBody: TableVirtualBodyHandle | undefined
  const leafColumns = createMemo(() => getTableOrderedLeafColumns(table as any))
  const headerGroups = () => table.getHeaderGroups()
  // 行模型只有 `rows`，取真实行数组交给虚拟化表体。
  const tableRows = () => table.getRowModel().rows
  const FlexRender = table.FlexRender
  return (
    <div class="w-full min-w-0 space-y-3">
      <Button
        variant="outlined"
        onClick={() => virtualBody?.scrollToIndex(500, { align: 'start' })}
      >
        滚到第 500 行
      </Button>
      <ExampleFrame>
        {/* 还是一个 <table>：表头在外层照常渲染并吸顶，只有表体换成虚拟化行。 */}
        <TableRoot scroll={{ y: 320 }}>
          <TableColGroup columns={leafColumns()} />
          <TableHeader>
            <For each={headerGroups()}>
              {(headerGroup) => (
                <TableRow>
                  <For each={headerGroup.headers}>
                    {(header) => (
                      <TableHead colSpan={header.colSpan}>
                        <Show when={!header.isPlaceholder}>
                          <FlexRender header={header} />
                        </Show>
                      </TableHead>
                    )}
                  </For>
                </TableRow>
              )}
            </For>
          </TableHeader>
          <TableVirtualBody
            ref={(handle) => {
              virtualBody = handle
            }}
            items={tableRows()}
            columnCount={leafColumns().length}
            getItemKey={(_, row) => row.id}
          >
            {(row) => (
              <TableRow>
                <For each={getTableVisibleCells(table as any, row)}>
                  {(cell: any) => (
                    <TableCell>
                      <FlexRender cell={cell} />
                    </TableCell>
                  )}
                </For>
              </TableRow>
            )}
          </TableVirtualBody>
        </TableRoot>
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">
        {virtualRowCount} 行数据，DOM 里只有可视区间的行：`TableVirtualBody` 用 TanStack Virtual
        算出可视区间，未渲染的行由上下两条占位行撑出高度，列宽、表头吸附、pinned
        单元格都还是原生表格布局。定位某一行要用 `ref.scrollToIndex`（虚拟化接管可视区间，直接改
        `scrollTop` 会被下一帧纠正）。
      </p>
    </div>
  )
}
