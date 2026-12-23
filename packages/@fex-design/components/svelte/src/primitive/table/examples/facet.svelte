<script lang="ts">
  import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/svelte/primitive/table'
  import { ExampleFrame, filterData, RenderTable, type TablePerson } from './_table-example-utils'

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'department', header: 'Department' },
    { accessorKey: 'status', header: 'Status' },
    { accessorKey: 'progress', header: 'Progress', cell: ({ getValue }) => `${getValue<number>()}%` },
  ]

  /** 分面：getFacetedUniqueValues 给每个选项的实时计数，getFacetedMinMaxValues 给数值区间。 */
  const table = useTable({
    data: filterData,
    columns,
    getRowId: (row) => row.id,
    // 分面基于本地筛选结果计算：关掉封装默认的 manualFiltering。
    columnFilters: { manualFiltering: false },
  })
  const facet = $derived.by(() => {
    void table.store.get()
    const statusColumn = table.getColumn('status')!
    const statusCounts = [...statusColumn.getFacetedUniqueValues().entries()]
    const progressRange = table.getColumn('progress')!.getFacetedMinMaxValues()
    return { statusCounts, progressRange }
  })
</script>

<div class="w-full min-w-0 space-y-3">
  <ExampleFrame>
    <div class="mb-3 flex flex-wrap gap-4 text-xs">
      <div>
        <span class="text-muted-foreground">Status 分面：</span>{#each facet.statusCounts as [value, count] (String(value))}
          <code class="me-2">{String(value)} ({count})</code>
        {/each}
      </div>
      <div>
        <span class="text-muted-foreground">Progress 区间：</span><code>{facet.progressRange ? `${facet.progressRange[0]}–${facet.progressRange[1]}` : '—'}</code>
      </div>
    </div>
    <RenderTable {table} />
  </ExampleFrame>
  <p class="text-xs text-muted-foreground">
    分面派生模型基于其他列的筛选结果计算，所以计数会随筛选变化。客户端用{' '}
    <code>getFacetedUniqueValues</code> / <code>getFacetedMinMaxValues</code>；服务端模式把分面计数随筛选请求一并返回并写进{' '}
    <code>facetedUniqueValues</code> option。
  </p>
</div>
