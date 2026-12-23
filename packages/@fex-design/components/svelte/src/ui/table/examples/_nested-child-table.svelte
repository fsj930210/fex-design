<script lang="ts">
  import { defaultTableFeatures, useTable, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import type { TablePerson } from "./_table-example-utils";


  const childColumns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "department", header: "Department" },
    { accessorKey: "status", header: "Status" },
    {
      accessorKey: "progress",
      header: "Progress",
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ];

  let { rows }: { rows: TablePerson[] } = $props();
  const table = useTable({
    get data() {
      return rows;
    },
    columns: childColumns,
    getRowId: (row) => row.id,
  });
</script>

<Table {table} scroll={{ x: 520 }} />
