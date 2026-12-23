<script lang="ts">
  import { defaultTableFeatures, useTable, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import { ExampleFrame, virtualData, type TablePerson } from "./_table-example-utils";


  const COLS = 30;
  const COL_WIDTH = 140;
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: "name", header: "Name", size: 200 },
    ...Array.from({ length: COLS }, (_, index) => ({
      id: `metric-${index}`,
      header: `Metric ${index + 1}`,
      accessorFn: (row: TablePerson) => (row.progress + index) % 100,
      size: COL_WIDTH,
    })),
  ];

  const table = useTable({
    data: virtualData.slice(0, 30),
    columns,
    getRowId: (row) => row.id,
  });
</script>

<div class="w-full min-w-0 space-y-3">
  <ExampleFrame>
    <Table
      {table}
      scroll={{ x: (COLS + 1) * COL_WIDTH, y: 320 }}
      virtual={{ columns: true }}
    />
  </ExampleFrame>
  <p class="text-xs text-muted-foreground">列虚拟要求列宽确定：每列宽度固定，共 31 列，总宽约 4340px。外层 scroll.x 撑出横向滚动，只渲染横向可视区间的列。</p>
</div>
