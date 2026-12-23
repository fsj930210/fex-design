<script lang="ts">
  import { defaultTableFeatures, useTable, renderComponent, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import FilterHeader from "./_filter-header.svelte";
  import FilterPopup from "./_filter-popup.svelte";
  import {
    ExampleFrame,
    filterData,
    filterDepartments,
    filterStatuses,
    type TablePerson,
  } from "./_table-example-utils";


  /** Header renderers live outside the component: an inline renderer would remount the popover each render. */
  const filterHeader = (label: string) =>
    ({ column }: { column: any }) => renderComponent(FilterHeader, { label, column });

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: "name",
      size: 200,
      header: filterHeader("Name"),
      meta: { filter: { type: "input", queryKey: "name" } },
      filterFn: "includesString",
    },
    {
      accessorKey: "department",
      size: 200,
      header: filterHeader("Department"),
      meta: {
        filter: {
          type: "radio-select",
          queryKey: "department",
          options: filterDepartments.map((value) => ({ value, label: value })),
        },
      },
      filterFn: "equalsString",
    },
    {
      accessorKey: "status",
      size: 200,
      header: filterHeader("Status"),
      meta: {
        filter: {
          type: "checkbox-select",
          queryKey: "status",
          options: filterStatuses.map((value) => ({ value, label: value })),
        },
      },
      filterFn: "arrIncludes",
    },
    {
      accessorKey: "progress",
      size: 200,
      header: filterHeader("Progress"),
      meta: {
        filter: {
          type: "custom",
          queryKey: "progress",
          popup: FilterPopup as any,
        },
      },
      filterFn: "greaterThanOrEqualTo",
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ];

  const table = useTable({
    data: filterData,
    columns,
    getRowId: (row) => row.id,
    // 列筛选本地计算：关掉封装默认的 manualFiltering。
    columnFilters: { manualFiltering: false },
  });
</script>

<ExampleFrame>
  <Table {table} scroll={{ x: 800 }} />
</ExampleFrame>
