<script lang="ts">
  import TableColGroup from './_table-col-group.svelte'
  import {
    defaultTableFeatures,
    getTableOrderedLeafColumns,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRoot,
    TableRow,
    FlexRender,
    getTableVisibleCells,
    useTable,
    type ColumnDef,
  } from '@fex-design/svelte/primitive/table'
  import { ExampleFrame, nestedData, type GroupPerson } from './_table-example-utils'

  const EXPAND_COLUMN_ID = '__expand__'

  const columns: ColumnDef<typeof defaultTableFeatures, GroupPerson>[] = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'department', header: 'Department' },
    { accessorKey: 'status', header: 'Status' },
    {
      accessorKey: 'progress',
      header: 'Progress',
      cell: ({ getValue }: any) => `${getValue<number>()}%`,
    },
  ]

  const table = useTable({
    data: nestedData,
    columns,
    getSubRows: (row) => row.children,
    getRowId: (row) => row.id,
    // 展开列由 useTable 自动插入到最前（沿用 __expand__ id）；展开状态本地计算。
    expanded: { id: EXPAND_COLUMN_ID },
    initialState: { expanded: { 'g-01': true } },
  })

  const headerGroups = $derived.by(() => {
    void table.store.get()
    return table.getHeaderGroups()
  })
  const rows = $derived.by(() => {
    void table.store.get()
    return table.getRowModel().rows.filter((row) => row.depth === 0)
  })
  const leafColumns = $derived.by(() => {
    void table.store.get()
    return getTableOrderedLeafColumns(table)
  })
</script>

<ExampleFrame>
  <TableRoot>
    <TableColGroup columns={leafColumns} />
    <TableHeader>
      {#each headerGroups as group (group.id)}
        <TableRow>
          {#each group.headers as header (header.id)}
            <TableHead colspan={header.colSpan}>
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
        {@const expanded = row.getIsExpanded() && row.subRows.length > 0}
        <TableRow>
          {#each getTableVisibleCells(table, row) as cell (cell.id)}
            {#if cell.column.id === EXPAND_COLUMN_ID}
              <TableCell class="align-top">
                <FlexRender {cell} />
              </TableCell>
            {:else if !(expanded && cell.column.id !== 'name')}
              <TableCell colspan={expanded ? columns.length : undefined}>
                <FlexRender {cell} />
                {#if expanded && cell.column.id === 'name'}
                  <div class="mt-3 p-2">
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
                        {#each row.subRows as subRow (subRow.id)}
                          <TableRow>
                            {#each getTableVisibleCells(table, subRow).slice(1) as subCell (subCell.id)}
                              <TableCell>
                                <FlexRender cell={subCell} />
                              </TableCell>
                            {/each}
                          </TableRow>
                        {/each}
                      </TableBody>
                    </TableRoot>
                  </div>
                {/if}
              </TableCell>
            {/if}
          {/each}
        </TableRow>
      {/each}
    </TableBody>
  </TableRoot>
</ExampleFrame>
