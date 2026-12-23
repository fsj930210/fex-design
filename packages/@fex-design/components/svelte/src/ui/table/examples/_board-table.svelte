<script lang="ts">
  import { defaultTableFeatures, useTable, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import { cn } from "@fex-design/utils";
  import { createMotionTargets } from "./_motion-target";
  import type { TablePerson } from "./_table-example-utils";

  interface BoardSortable {
    getContainerProps: (containerId: string) => Record<string, any>;
    getItemProps: (id: string, containerId: string) => Record<string, any>;
    getMotionStyle: (id: string) => string;
    registerMotionTarget: (id: string, element: HTMLElement | null) => void;
  }


  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "department", header: "Department" },
    { accessorKey: "status", header: "Status" },
  ];

  let {
    tableId,
    title,
    rows,
    sortable,
  }: {
    tableId: string;
    title: string;
    rows: TablePerson[];
    sortable: BoardSortable;
  } = $props();

  const table = useTable({
    get data() {
      return rows;
    },
    columns,
    getRowId: (row) => row.id,
  });

  const containerProps = $derived(sortable.getContainerProps(tableId));
  const motion = $derived(createMotionTargets(sortable));

  function rowProps(row: any) {
    const props = sortable.getItemProps(String(row.id), tableId);
    return {
      ...props,
      // 行本身不挂 motion style：<td> 已带同一份 FLIP 位移/透明度，避免 tr + td 嵌套 transform 翻倍。
      style: undefined,
      class: cn("cursor-grab touch-none", props.class as string | undefined),
    } as any;
  }

  function cellProps(cell: any) {
    const id = String(cell.row.id);
    return {
      ...motion(id),
      style: sortable.getMotionStyle(id),
    } as any;
  }
</script>

<section
  {...(containerProps as Record<string, any>)}
  class={cn("min-w-0 flex-1 rounded-lg border p-3", containerProps.class as string | undefined)}
>
  <strong class="mb-2 block text-sm">{title}</strong>
  <Table {table} onRow={rowProps} onCell={cellProps} />
</section>
