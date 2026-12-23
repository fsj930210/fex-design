<script lang="ts">
  import { defaultTableFeatures, useTable, renderComponent, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import GroupDepartmentCell from "./_group-department-cell.svelte";
  import GroupNameCell from "./_group-name-cell.svelte";
  import GroupProgressAggregatedCell from "./_group-progress-aggregated-cell.svelte";
  import { ExampleFrame, groupingData, type TablePerson } from "./_table-example-utils";


  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: "department",
      header: "Department",
      cell: ({ row, getValue }) =>
        renderComponent(GroupDepartmentCell, { row, value: getValue() }),
    },
    {
      accessorKey: "name",
      header: "Name",
      enableGrouping: false,
      cell: ({ row }) => renderComponent(GroupNameCell, { row }),
    },
    {
      accessorKey: "progress",
      header: "Progress",
      aggregationFn: "mean",
      aggregatedCell: ({ getValue }) =>
        renderComponent(GroupProgressAggregatedCell, { value: getValue() }),
      cell: ({ row }) => String(row.original.progress),
    },
  ];

  const table = useTable({
    data: groupingData,
    columns,
    getRowId: (row) => row.id,
    // 分组与分组行的展开都本地计算：关掉封装默认的 manual*。
    // groupedColumnMode: false 阻止分组列被重排到最前，展开列才能稳定停在首列。
    grouping: { manualGrouping: false, groupedColumnMode: false },
    // 展开列由 useTable 自动插入到最前，无需手写 createExpandColumn。
    expanded: {},
    initialState: { grouping: ["department"], expanded: true },
  });
</script>

<ExampleFrame>
  <Table {table} scroll={{ x: 560 }} />
</ExampleFrame>
