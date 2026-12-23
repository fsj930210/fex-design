<script lang="ts">
  import type { VirtualColumnWindow } from '@fex-design/core/table/use-table-options'
  import {
    defaultTableFeatures,
    FlexRender,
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
  } from '@fex-design/svelte/primitive/table'
  import { ExampleFrame, type TablePerson, virtualData } from './_table-example-utils'
  import TableColGroup from './_table-col-group.svelte'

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
  const table = useTable({
    data: virtualData.slice(0, 30),
    columns,
    getRowId: (row) => row.id,
  })
  const leafColumns = $derived.by(() => {
    void table.store.get()
    return getTableOrderedLeafColumns(table)
  })
  const headerGroups = $derived.by(() => {
    void table.store.get()
    return table.getHeaderGroups()
  })
  const tableRows = $derived.by(() => {
    void table.store.get()
    return table.getRowModel().rows
  })
  const columnWidths = $derived(
    leafColumns.map((column: any) => column.getSize?.() ?? column.columnDef?.size ?? 150),
  )

  function headerIndex(header: any) {
    return leafColumns.findIndex((column: any) => column.id === header.column?.id)
  }
  function visibleHeaders(headers: any[], window?: VirtualColumnWindow) {
    return headers.filter((header) => {
      if (!window?.virtualized) return true
      const index = headerIndex(header)
      return index >= window.start && index < window.end
    })
  }
  function visibleCells(row: any, window?: VirtualColumnWindow) {
    const cells = getTableVisibleCells(table, row)
    return window?.virtualized ? cells.slice(window.start, window.end) : cells
  }
</script>

<div class="w-full min-w-0 space-y-3">
  <ExampleFrame>
    <TableRoot scroll={{ x: (COLS + 1) * COL_WIDTH, y: 320 }}>
      <TableColumnVirtualizer widths={columnWidths}>
        {#snippet children(columnWindow)}
          <TableColGroup columns={leafColumns} {columnWindow} />
          <TableHeader>
            {#each headerGroups as headerGroup (headerGroup.id)}
              <TableRow>
                {#if columnWindow?.virtualized && columnWindow.leadingWidth > 0}
                  <TableHead aria-hidden="true" style={`width:${columnWindow.leadingWidth}px;padding:0`} />
                {/if}
                {#each visibleHeaders(headerGroup.headers, columnWindow) as header (header.id)}
                  <TableHead colspan={header.colSpan}>
                    {#if !header.isPlaceholder}
                      <FlexRender {header} />
                    {/if}
                  </TableHead>
                {/each}
                {#if columnWindow?.virtualized && columnWindow.trailingWidth > 0}
                  <TableHead aria-hidden="true" style={`width:${columnWindow.trailingWidth}px;padding:0`} />
                {/if}
              </TableRow>
            {/each}
          </TableHeader>
          <TableVirtualBody
            items={tableRows}
            columnCount={leafColumns.length}
            getItemKey={(_, row) => row.id}
          >
            {#snippet children(row)}
              <TableRow>
                {#if columnWindow?.virtualized && columnWindow.leadingWidth > 0}
                  <TableCell aria-hidden="true" style={`width:${columnWindow.leadingWidth}px;padding:0`} />
                {/if}
                {#each visibleCells(row, columnWindow) as cell (cell.id)}
                  <TableCell>
                    <FlexRender {cell} />
                  </TableCell>
                {/each}
                {#if columnWindow?.virtualized && columnWindow.trailingWidth > 0}
                  <TableCell aria-hidden="true" style={`width:${columnWindow.trailingWidth}px;padding:0`} />
                {/if}
              </TableRow>
            {/snippet}
          </TableVirtualBody>
        {/snippet}
      </TableColumnVirtualizer>
    </TableRoot>
  </ExampleFrame>
  <p class="text-xs text-muted-foreground">列虚拟要求列宽确定：每列宽度固定，共 31 列，总宽约 4340px。外层 scroll.x 撑出横向滚动，只渲染横向可视区间的列。</p>
</div>
