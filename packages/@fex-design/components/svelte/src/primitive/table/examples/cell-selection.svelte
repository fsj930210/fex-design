<script lang="ts">
  import {
    useTable,
    defaultTableFeatures,
    FlexRender,
    type ColumnDef,
  } from '@fex-design/svelte/primitive/table'
  import {
    getTableOrderedLeafColumns,
    getTableVisibleCells,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRoot,
    TableRow,
  } from '@fex-design/svelte/primitive/table'
  import { ExampleFrame, filterData, type TablePerson } from './_table-example-utils'
  import TableColGroup from './_table-col-group.svelte'

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'department', header: 'Department' },
    { accessorKey: 'status', header: 'Status' },
    {
      accessorKey: 'progress',
      header: 'Progress',
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ]

  /** 单元格选区：点击/拖拽接线 feature 的 handler，高亮跟着选择走。 */
  // 封装 useTable：features 全量预绑、manual* 默认 true（服务端默认），纯渲染场景一行配置。
  const table = useTable({
    data: filterData,
    columns,
    getRowId: (row) => row.id,
    // initialState 给一块初始选区，点击/拖拽后由 feature 的 atom 接管。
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
  const leafColumns = $derived.by(() => {
    void table.store.get()
    return getTableOrderedLeafColumns(table)
  })
  const headerGroups = $derived.by(() => {
    void table.store.get()
    return table.getHeaderGroups()
  })
  const rows = $derived.by(() => {
    void table.store.get()
    return table.getRowModel().rows
  })
</script>

<div class="w-full min-w-0 space-y-3">
  <ExampleFrame>
    <TableRoot>
      <TableColGroup columns={leafColumns} />
      <TableHeader>
        {#each headerGroups as headerGroup (headerGroup.id)}
          <TableRow>
            {#each headerGroup.headers as header (header.id)}
              <TableHead>
                {#if !header.isPlaceholder}
                  <FlexRender {header} />
                {/if}
              </TableHead>
            {/each}
          </TableRow>
        {/each}
      </TableHeader>
      <TableBody>
        {#each rows as row (row.id)}
          <TableRow>
            {#each getTableVisibleCells(table, row) as cell (cell.id)}
              <TableCell
                data-selected={cell.getIsSelected?.() ? '' : undefined}
                class="data-[selected]:bg-primary/25 data-[selected]:ring-1 data-[selected]:ring-inset data-[selected]:ring-primary/50"
                onmousedown={cell.getSelectionStartHandler?.()}
                onmouseenter={cell.getSelectionExtendHandler?.()}
              >
                <FlexRender {cell} />
              </TableCell>
            {/each}
          </TableRow>
        {/each}
      </TableBody>
    </TableRoot>
  </ExampleFrame>
  <p class="text-xs text-muted-foreground">
    点击单元格选中，按住拖动框选，Shift 扩选、Ctrl/Cmd 加选。<code>cellSelectionFeature</code> 提供
    <code> cell.getIsSelected()</code> 与 <code>table.getSelectedCellRangesData()</code>，选择状态由 feature 管理，按需读取。
  </p>
</div>
