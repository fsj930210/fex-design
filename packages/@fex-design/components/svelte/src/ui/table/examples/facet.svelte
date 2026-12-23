<script lang="ts">
  import { defaultTableFeatures, useTable, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import { ExampleFrame, filterData, type TablePerson } from "./_table-example-utils";


  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "department", header: "Department" },
    { accessorKey: "status", header: "Status" },
    { accessorKey: "progress", header: "Progress", cell: ({ getValue }) => `${getValue<number>()}%` },
  ];

  const table = useTable({
    data: filterData,
    columns,
    getRowId: (row) => row.id,
    // 分面基于本地筛选结果计算：关掉封装默认的 manualFiltering。
    columnFilters: { manualFiltering: false },
  });
  const statusCounts = $derived(table.getColumn("status")!.getFacetedUniqueValues());
  const progressRange = $derived(table.getColumn("progress")!.getFacetedMinMaxValues());
</script>

{#snippet toolbar()}
  <div class="flex flex-wrap gap-4 text-xs">
    <div>
      <span class="text-muted-foreground">Status 分面：</span>{#each [...statusCounts.entries()] as [value, count] (String(value))}
        <code class="me-2">{String(value)} ({count})</code>
      {/each}
    </div>
    <div>
      <span class="text-muted-foreground">Progress 区间：</span><code>{progressRange ? `${progressRange[0]}–${progressRange[1]}` : "—"}</code>
    </div>
  </div>
{/snippet}

<div class="w-full min-w-0 space-y-3">
  <ExampleFrame>
    <Table {table} toolbar={toolbar} />
  </ExampleFrame>
  <p class="text-xs text-muted-foreground">
    分面派生模型基于其他列的筛选结果计算，所以计数会随筛选变化。客户端用{' '}
    <code>getFacetedUniqueValues</code> / <code>getFacetedMinMaxValues</code>；服务端模式把分面计数随筛选请求一并返回并写进{' '}
    <code>facetedUniqueValues</code> option。
  </p>
</div>
