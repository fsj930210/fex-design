<script lang="ts">
  import TableColGroup from './_table-col-group.svelte'
  import {
    defaultTableFeatures,
    FlexRender,
    getTableOrderedLeafColumns,
    getTableVisibleCells,
    renderComponent,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRoot,
    TableRow,
    useTable,
    type ColumnDef,
  } from '@fex-design/svelte/primitive/table'
  import { ExampleFrame, groupingData, type TablePerson } from './_table-example-utils'
  import GroupDepartmentCell from './_group-department-cell.svelte'
  import GroupNameCell from './_group-name-cell.svelte'
  import GroupAverageCell from './_group-average-cell.svelte'

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: 'department',
      header: 'Department',
      cell: ({ row, getValue }) => renderComponent(GroupDepartmentCell, { row, value: getValue() }),
    },
    {
      accessorKey: 'name',
      header: 'Name',
      enableGrouping: false,
      cell: ({ row }) => renderComponent(GroupNameCell, { row }),
    },
    {
      accessorKey: 'progress',
      header: 'Progress',
      aggregationFn: 'mean',
      aggregatedCell: ({ getValue }) => renderComponent(GroupAverageCell, { value: Math.round(Number(getValue())) }),
      cell: ({ row }) => String(row.original.progress),
    },
  ]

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

  const headerGroups = $derived.by(() => {
    void table.store.get()
    return table.getHeaderGroups()
  })
  const rows = $derived.by(() => {
    void table.store.get()
    return table.getRowModel().rows
  })
  const leafColumns = $derived.by(() => {
    void table.store.get()
    return getTableOrderedLeafColumns(table)
  })
  const cellsFor = (row: any) => {
    void table.store.get()
    return getTableVisibleCells(table, row)
  }
</script>

<ExampleFrame>
  <TableRoot class="min-w-[560px]">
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
        <TableRow>
          {#each cellsFor(row) as cell (cell.id)}
            <TableCell>
              <FlexRender {cell} />
            </TableCell>
          {/each}
        </TableRow>
      {/each}
    </TableBody>
  </TableRoot>
</ExampleFrame>
