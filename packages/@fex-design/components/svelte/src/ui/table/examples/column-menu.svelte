<script lang="ts">
  import { defaultTableFeatures, useTable, renderComponent, type ColumnDef } from "@fex-design/svelte/ui/table";
  import {
    Table,
    type TableColumnMenuAction,
  } from "@fex-design/svelte/ui/table";
  import ColumnMenuHeader from "./_column-menu-header.svelte";
  import MenuActionItem from "./_menu-action-item.svelte";
  import { ExampleFrame, people, type TablePerson } from "./_table-example-utils";


  let lastAction = $state("点击表头的按钮打开菜单");
  const MENU_ITEMS = ["pin", "copy-name", "visibility"] as const;

  const copyColumnName: TableColumnMenuAction<typeof defaultTableFeatures, TablePerson> = {
    key: "copy-name",
    render: MenuActionItem as any,
    props: {
      value: "copy-name",
      label: "Copy column name",
      onSelect: (column: any) => {
        lastAction = `已复制列名：${column.id}`;
      },
    },
  };
  const pinFirst: TableColumnMenuAction<typeof defaultTableFeatures, TablePerson> = {
    key: "pin",
    render: MenuActionItem as any,
    props: {
      value: "pin-first",
      label: "Pin to start (自定义覆盖)",
      onSelect: (column: any) => {
        column.pin("start");
        lastAction = `已固定「${column.id}」到左侧`;
      },
    },
  };
  const strategies = { "copy-name": copyColumnName, pin: pinFirst };

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: "name",
      header: ({ column }) =>
        renderComponent(ColumnMenuHeader, { label: "Name", column, table, items: MENU_ITEMS, strategies }),
    },
    {
      accessorKey: "department",
      header: ({ column }) =>
        renderComponent(ColumnMenuHeader, { label: "Department", column, table, items: MENU_ITEMS, strategies }),
    },
    {
      accessorKey: "status",
      header: ({ column }) =>
        renderComponent(ColumnMenuHeader, { label: "Status", column, table, items: MENU_ITEMS, strategies }),
    },
  ];
  const table = useTable({data: people, columns, getRowId: (row) => row.id });
</script>

<div class="space-y-2">
  <p class="text-xs text-muted-foreground">{lastAction}</p>
  <ExampleFrame>
    <Table {table} />
  </ExampleFrame>
  <p class="text-xs text-muted-foreground">面板内容与触发方式解耦：TableColumnMenu（点击）和 TableColumnContextMenu（右键）共用 TableColumnMenuContent 与同一份策略注册表；自定义项只需注册一条 &#123; key, render &#125;，覆盖内置项传同 key 的 strategies 即可。</p>
</div>
