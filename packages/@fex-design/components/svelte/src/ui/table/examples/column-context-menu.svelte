<script lang="ts">
  import { defaultTableFeatures, useTable, renderComponent, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import SortHeader from "./_sort-header.svelte";
  import { ExampleFrame, people, type TablePerson } from "./_table-example-utils";


  let lastAction = $state("右键任意表头打开菜单");

  const sortHeader = (label: string) => ({ column }: { column: any }) =>
    renderComponent(SortHeader, { label, column });

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: "name", header: sortHeader("Name") },
    { accessorKey: "department", header: sortHeader("Department") },
    { accessorKey: "status", header: sortHeader("Status") },
    {
      accessorKey: "progress",
      header: sortHeader("Progress"),
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ];
  const table = useTable({
    data: people,
    columns,
    // 菜单里的排序项点击后本地生效：关掉服务端默认。
    sorting: { manualSorting: false },
    getRowId: (row) => row.id,
  });

  /** 每个表头都是右键触发区（整块 th 都能右键）。 */
  function trackContextMenu(node: HTMLElement) {
    const handler = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const columnId = target.closest("th")?.getAttribute("data-column-id");
      if (columnId) lastAction = `已打开「${columnId}」列的右键菜单`;
    };
    node.addEventListener("contextmenu", handler, true);
    return {
      destroy() {
        node.removeEventListener("contextmenu", handler, true);
      },
    };
  }

  function headerAttrs(header: any) {
    return { "data-column-id": header.column.id };
  }
</script>

<div class="space-y-2" use:trackContextMenu>
  <p class="text-xs text-muted-foreground">{lastAction}</p>
  <ExampleFrame>
    <Table {table} contextMenu onHeaderCell={headerAttrs} />
  </ExampleFrame>
  <p class="text-xs text-muted-foreground">
    菜单项：Sort 子菜单（无排序 / 升序 / 降序，图标与表头排序按钮一致）、Pin column 子菜单（No
    Pin / Pin Left / Pin
    Right，当前项禁用）、左右移动、显隐子菜单、Autosize、重置尺寸、重置列。右键整块表头即可触发，也支持
    Shift + F10 / ContextMenu 键。
  </p>
</div>
