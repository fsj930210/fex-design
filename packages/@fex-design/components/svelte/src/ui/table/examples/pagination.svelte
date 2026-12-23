<script lang="ts">
  import { defaultTableFeatures, useTable, renderComponent, type ColumnDef, type PaginationState } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import StatusCapitalizeCell from "./_status-capitalize-cell.svelte";
  import TabularPercentCell from "./_tabular-percent-cell.svelte";
  import { ExampleFrame, paginationData, type TablePerson } from "./_table-example-utils";


  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: "name", header: "Name", size: 200 },
    { accessorKey: "department", header: "Department", size: 150 },
    {
      accessorKey: "status",
      header: "Status",
      size: 110,
      cell: ({ getValue }) => renderComponent(StatusCapitalizeCell, { value: getValue<string>() }),
    },
    {
      accessorKey: "progress",
      header: "Progress",
      size: 90,
      cell: ({ getValue }) => renderComponent(TabularPercentCell, { value: getValue<number>() }),
    },
  ];

  // One state object drives both the table and the pagination bar, so the two can never disagree
  // about which page is showing. `pageIndex` is 0-based (TanStack), `page` is 1-based (pagination).
  let pagination = $state<PaginationState>({ pageIndex: 0, pageSize: 5 });
  const table = useTable({
    data: paginationData,
    columns,
    getRowId: (row) => row.id,
    // 分页受控并本地计算：切片与回调归 pagination 组。
    pagination: {
      manualPagination: false,
      get state() {
        return pagination;
      },
      onPaginationChange: (updater) => {
        pagination = typeof updater === "function" ? updater(pagination) : updater;
      },
    },
  });
</script>

<ExampleFrame>
  <Table
    {table}
    pagination={{
      total: paginationData.length,
      pageSizeOptions: [5, 10, 20],
      showSizeChanger: true,
      showTotal: true,
      showQuickJumper: true,
    }}
    scroll={{ x: 560 }}
  />
</ExampleFrame>
