<script lang="ts">
  import { defaultTableFeatures, useTable, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Input } from "@fex-design/svelte/ui/input";
  import { Table } from "@fex-design/svelte/ui/table";
  import { ExampleFrame, filterData, type TablePerson } from "./_table-example-utils";


  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "department", header: "Department" },
    { accessorKey: "status", header: "Status" },
    { accessorKey: "progress", header: "Progress", cell: ({ getValue }) => `${getValue<number>()}%` },
  ];

  let value = $state("");
  const table = useTable({
    data: filterData,
    columns,
    getRowId: (row) => row.id,
    // 全局筛选与列筛选共用 manualFiltering；这里要本地算，显式改回 false。
    columnFilters: { manualFiltering: false },
    globalFilter: {
      globalFilterFn: "includesString",
      get state() {
        return value;
      },
    },
  });
</script>

{#snippet toolbar()}
  <Input
    value={value}
    placeholder="搜索所有列…"
    oninput={(event) => (value = event.currentTarget.value)}
    class="max-w-xs"
  />
{/snippet}

<div class="w-full min-w-0 space-y-3">
  <ExampleFrame>
    <Table {table} toolbar={toolbar} />
  </ExampleFrame>
  <p class="text-xs text-muted-foreground">
    顶部输入框调用 <code>table.setGlobalFilter</code>，一次输入同时匹配全部四列。全局筛选与列筛选共用{' '}
    <code>manualFiltering</code>：本地演示设为 <code>false</code>，服务端模式由默认{' '}
    <code>true</code> 接管并把筛选条件经 <code>onColumnFiltersChange</code> 发出。
  </p>
</div>
