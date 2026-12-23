<script lang="ts">
  import { defaultTableFeatures, useTable, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import { ExampleFrame, mergedData, type MergedRow } from "./_table-example-utils";


  const columns: ColumnDef<typeof defaultTableFeatures, MergedRow>[] = [
    {
      id: "name-group",
      header: "Name",
      meta: { span: { rowSpan: 2 } },
      columns: [{ accessorKey: "name", header: "", meta: { span: { hidden: true } } }],
    },
    {
      id: "contact-group",
      header: "Contact",
      columns: [
        { accessorKey: "email", header: "Email", meta: { ellipsis: true } },
        { accessorKey: "phone", header: "Phone" },
      ],
    },
    {
      id: "status-group",
      header: "Status",
      meta: { span: { rowSpan: 2 } },
      columns: [{ accessorKey: "status", header: "", meta: { span: { hidden: true } } }],
    },
  ];

  const table = useTable({data: mergedData, columns });

  function onCell(cell: any) {
    const row = cell.row.original;
    if ((cell.column.id === "name" || cell.column.id === "status") && row.span2)
      return { rowSpan: 2 };
    if ((cell.column.id === "name" || cell.column.id === "status") && row.covered)
      return { hidden: true };
    return undefined;
  }
</script>

<ExampleFrame>
  <Table {table} scroll={{ x: 560 }} border striped onCell={onCell} />
</ExampleFrame>
