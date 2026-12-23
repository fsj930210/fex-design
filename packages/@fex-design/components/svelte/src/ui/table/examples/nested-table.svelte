<script lang="ts">
  import {
    defaultTableFeatures,
    useTable,
    renderComponent,
    type ColumnDef,
  } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import NestedNameCell from "./_nested-name-cell.svelte";
  import { ExampleFrame, nestedData, type GroupPerson } from "./_table-example-utils";

  const EXPAND_COLUMN_ID = "__expand__";

  const columns: ColumnDef<typeof defaultTableFeatures, GroupPerson>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => {
        const group = row.original;
        return renderComponent(NestedNameCell, {
          group,
          open: row.getIsExpanded(),
        });
      },
    },
    { accessorKey: "department", header: "Department" },
    { accessorKey: "status", header: "Status" },
    {
      accessorKey: "progress",
      header: "Progress",
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ];

  const table = useTable({
    data: nestedData,
    columns,
    getSubRows: (row) => row.children,
    getRowId: (row) => row.id,
    // 展开列由 useTable 自动插入到最前（沿用 __expand__ id 供 onCell 定位）；展开状态本地计算，子行不参与渲染（内容嵌在 name cell）。
    expanded: { id: EXPAND_COLUMN_ID },
    initialState: { expanded: { "g-01": true } },
  });

  function onRow(row: any) {
    return row.depth > 0 ? { hidden: true } : undefined;
  }

  function onCell(cell: any) {
    // 展开列的按钮单元格与内嵌子表格的高单元格同行，靠顶部对齐按钮，避免按钮垂直居中。
    if (cell.column.id === EXPAND_COLUMN_ID) return { style: { verticalAlign: "top" } };
    const group = cell.row.original as GroupPerson;
    if (!cell.row.getIsExpanded() || !group.children?.length) return undefined;
    return cell.column.id === "name"
      ? { colSpan: columns.length }
      : { hidden: true };
  }
</script>

<ExampleFrame>
  <Table {table} scroll={{ x: 620 }} onRow={onRow} onCell={onCell} />
</ExampleFrame>
