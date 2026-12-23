<script lang="ts">
  import { defaultTableFeatures, useTable, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import { ExampleFrame, people, type TablePerson } from "./_table-example-utils";


  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "department", header: "Department" },
    { accessorKey: "status", header: "Status" },
    {
      accessorKey: "progress",
      header: "Progress",
      cell: ({ getValue }) => `${getValue<number>()}%`,
      meta: { align: "end" },
    },
  ];

  const table = useTable({data: people, columns, getRowId: (row) => row.id });

  const directions = ["ltr", "rtl"] as const;
</script>

<div class="grid w-full gap-6 lg:grid-cols-2">
  {#each directions as direction (direction)}
    <section class="grid min-w-0 gap-3 rounded-lg border p-4" dir={direction}>
      <strong>{direction === "ltr" ? "LTR · 左到右" : "RTL · 右到左"}</strong>
      <ExampleFrame>
        <Table {table} />
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">外层容器 dir 切换，列对齐与固定列偏移都走 CSS 逻辑属性自动镜像。</p>
    </section>
  {/each}
</div>
