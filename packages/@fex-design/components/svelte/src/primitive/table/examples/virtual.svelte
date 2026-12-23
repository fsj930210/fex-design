<script lang="ts">
  import { Button } from '@fex-design/svelte/ui/button'
  import {
    defaultTableFeatures,
    FlexRender,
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
  } from '@fex-design/svelte/primitive/table'
  import TableColGroup from './_table-col-group.svelte'
  import {
    ExampleFrame,
    type TablePerson,
    virtualData,
    virtualRowCount,
  } from './_table-example-utils'

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: 'Name', size: 240 },
    { accessorKey: 'department', header: 'Department', size: 200 },
    { accessorKey: 'status', header: 'Status', size: 160 },
    { accessorKey: 'progress', header: 'Progress', size: 160 },
  ]
  // 封装 useTable：features 全量预绑、manual* 默认 true（服务端默认），纯渲染场景一行配置。
  const table = useTable({
    data: virtualData,
    columns,
    getRowId: (row) => row.id,
  })
  let virtualBody = $state<TableVirtualBodyHandle | null>(null)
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
</script>

<div class="w-full min-w-0 space-y-3">
  <Button variant="outlined" onclick={() => virtualBody?.scrollToIndex(500, { align: 'start' })}>
    滚到第 500 行
  </Button>
  <ExampleFrame>
    <!-- 还是一个 <table>：表头在外层照常渲染并吸顶，只有表体换成虚拟化行。 -->
    <TableRoot scroll={{ y: 320 }}>
      <TableColGroup columns={leafColumns} />
      <TableHeader>
        {#each headerGroups as headerGroup (headerGroup.id)}
          <TableRow>
            {#each headerGroup.headers as header (header.id)}
              <TableHead colspan={header.colSpan}>
                {#if !header.isPlaceholder}
                  <FlexRender {header} />
                {/if}
              </TableHead>
            {/each}
          </TableRow>
        {/each}
      </TableHeader>
      <TableVirtualBody
        bind:this={virtualBody}
        items={tableRows}
        columnCount={leafColumns.length}
        getItemKey={(_, row) => row.id}
      >
        {#snippet children(row)}
          <TableRow>
            {#each getTableVisibleCells(table, row) as cell (cell.id)}
              <TableCell>
                <FlexRender {cell} />
              </TableCell>
            {/each}
          </TableRow>
        {/snippet}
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
