<script lang="ts">
  import { defaultTableFeatures, useTable, type ColumnDef } from "@fex-design/svelte/ui/table";
  import {
    Table,
    type TableClassNames,
    type TableStyles,
  } from "@fex-design/svelte/ui/table";
  import { ExampleFrame, people, type TablePerson } from "./_table-example-utils";

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "department", header: "Department" },
    { accessorKey: "status", header: "Status" },
    {
      accessorKey: "progress",
      header: "Progress",
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ];

  // classNames 按语义部件挂类名，styles 按同一组部件挂原生样式；两者与 border/striped 等外观开关叠加。
  const classNames: TableClassNames = {
    container: "rounded-xl border border-violet-200 overflow-hidden",
    head: "text-violet-800",
    headerRow: "bg-violet-50",
    row: "even:bg-violet-50/50",
    cell: "font-medium",
  };

  const styles: TableStyles = {
    table: "letter-spacing:0.01em",
    head: "color:#6d28d9",
    row: "transition:background-color 120ms ease",
  };

  const table = useTable({data: people, columns, getRowId: (row) => row.id });
</script>

<div class="flex w-full min-w-0 flex-col gap-4">
  <div class="space-y-2">
    <p class="text-xs font-medium text-muted-foreground">classNames 覆盖结构部件</p>
    <ExampleFrame>
      <Table {table} border {classNames} />
    </ExampleFrame>
  </div>
  <div class="space-y-2">
    <p class="text-xs font-medium text-muted-foreground">styles 覆盖原生样式</p>
    <ExampleFrame>
      <Table {table} border {styles} />
    </ExampleFrame>
  </div>
</div>
