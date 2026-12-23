<script lang="ts">
  import { defaultTableFeatures, useTable, renderComponent, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import RowPinCell from "./_row-pin-cell.svelte";
  import { ExampleFrame, rowPinData, type PinnedRowPerson } from "./_table-example-utils";

  // 列宽 `size` 由 column sizing feature 提供。

  const columns: ColumnDef<typeof defaultTableFeatures, PinnedRowPerson>[] = [
    { accessorKey: "name", header: "Name", size: 180 },
    { accessorKey: "department", header: "Department", size: 160 },
    { accessorKey: "role", header: "Role", size: 175 },
    { accessorKey: "location", header: "Location", size: 150 },
    {
      accessorKey: "progress",
      header: "Progress",
      size: 115,
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
    {
      id: "pin",
      header: "",
      size: 64,
      cell: ({ row }) =>
        renderComponent(RowPinCell, { row, pinned: Boolean(row.getIsPinned()) }),
    },
  ];

  const table = useTable({
    data: rowPinData,
    columns,
    getRowId: (row) => row.id,
    initialState: {
      // 两行固定到顶部会按 pin 顺序堆叠，底部固定从下往上排。
      rowPinning: { top: ["r-02", "r-11"], bottom: ["r-14"] },
    },
  });
</script>

<ExampleFrame>
  <Table {table} scroll={{ x: 844, y: 280 }} />
  <p class="mt-2 text-xs text-muted-foreground">
    r-02 与 r-11 被抽出滚动区，固定在表头下方（按 pin 顺序堆叠），r-14
    固定在底部；中间行照常滚动。点行尾的图钉可以把任意行固定到顶部或取消。
  </p>
</ExampleFrame>
