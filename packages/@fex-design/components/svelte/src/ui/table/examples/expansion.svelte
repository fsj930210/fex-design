<script lang="ts">
  import { defaultTableFeatures, useTable, type ColumnDef, Table } from "@fex-design/svelte/ui/table";
  import { ExampleFrame, expandTreeData, type TreePerson } from "./_table-example-utils";

  const columns: ColumnDef<typeof defaultTableFeatures, TreePerson>[] = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "department", header: "Department" },
  ];

  const table = useTable({
    data: expandTreeData,
    columns,
    getSubRows: (row) => row.children,
    getRowId: (row) => row.id,
    // 展开列自动插入（size: 60）；子行缩进内置；展开状态本地计算。
    expanded: { size: 60 },
    initialState: { expanded: { "p-01": true, "p-01-b": true } },
  });
</script>

<div class="w-full min-w-0 space-y-3">
  <p class="text-xs text-muted-foreground">子行按 row.depth 逐层缩进 20px（expanded.indent 内置，默认 20，传 false 关闭）：展开按钮列与 Name 列一起右移，Department 保持对齐；开启后需给展开列留足宽度。</p>
  <ExampleFrame>
    <Table {table} />
  </ExampleFrame>
</div>
