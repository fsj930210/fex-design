<script lang="ts">
  import { defaultTableFeatures, useTable, renderComponent, type ColumnDef, type PaginationState } from "@fex-design/svelte/ui/table";
  import { Radio, RadioGroup } from "@fex-design/svelte/ui/radio";
  import { Table, createRowNumberColumn } from "@fex-design/svelte/ui/table";
  import StatusCapitalizeCell from "./_status-capitalize-cell.svelte";
  import { ExampleFrame, rowNumberData, type TablePerson } from "./_table-example-utils";


  let scope = $state<"page" | "all">("page");
  let pagination = $state<PaginationState>({ pageIndex: 0, pageSize: 5 });
  const columns = $derived<ColumnDef<typeof defaultTableFeatures, TablePerson>[]>([
    createRowNumberColumn<typeof defaultTableFeatures, TablePerson>({ scope }),
    { accessorKey: "name", header: "Name", size: 190 },
    { accessorKey: "department", header: "Department", size: 150 },
    {
      accessorKey: "status",
      header: "Status",
      size: 110,
      cell: ({ getValue }) => renderComponent(StatusCapitalizeCell, { value: getValue<string>() }),
    },
  ]);
  const table = useTable({
    data: rowNumberData,
    get columns() {
      return columns;
    },
    getRowId: (row) => row.id,
    // 序号列由工厂提供（scope 切换），本例不传 rowNumber 组，避免自动插入第二列；分页受控并本地计算。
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

<div class="w-full min-w-0 space-y-3">
  <RadioGroup
    orientation="horizontal"
    class="w-fit gap-3"
    value={scope}
    onChange={(value) => (scope = value as "page" | "all")}
  >
    <Radio value="page">当页序号</Radio>
    <Radio value="all">全量序号</Radio>
  </RadioGroup>
  <ExampleFrame>
    <Table
      {table}
      pagination={{
        total: rowNumberData.length,
        pageSizeOptions: [5, 10, 20],
        showSizeChanger: true,
        showTotal: true,
        showQuickJumper: true,
      }}
      scroll={{ x: 560 }}
    />
  </ExampleFrame>
  <p class="text-xs text-muted-foreground">createRowNumberColumn 默认表头「序号」、当页从 1 重新数；scope: 'all' 跨页连续。排序、筛选后都按当前显示顺序重排，编号不跟原始数据下标走。</p>
</div>
