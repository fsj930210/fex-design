<script lang="ts">
  import { defaultTableFeatures, useTable, renderComponent, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import SortHeader from "./_sort-header.svelte";
  import { ExampleFrame, people, type TablePerson } from "./_table-example-utils";


  let multi = $state(false);

  /** 表头「文字 + 排序按钮」的写法：按钮不参与省略，文字长了由列 `meta.ellipsis` 处理。 */
  function sortHeader(label: string, variant: "default" | "icons" | "function" = "default") {
    return ({ column }: { column: any }) => renderComponent(SortHeader, { label, column, variant });
  }

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: "name",
      // 默认三态箭头：升序 / 降序 / 取消，点击方向与顺序由 TanStack 决定。
      header: sortHeader("Name"),
    },
    {
      accessorKey: "progress",
      // icon 传对象：三态各给节点，没给的态回落内置箭头。
      header: sortHeader("Progress", "icons"),
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
    {
      accessorKey: "department",
      // icon 传函数：up / down 两个图标各自按方向高亮，unsorted 时都是 muted。
      header: sortHeader("Department", "function"),
    },
    { accessorKey: "status", header: "Status" },
  ];
  const table = useTable({
    data: people,
    columns,
    // 排序组：manualSorting 改 false 切客户端排序（封装默认 true 走服务端）。
    sorting: {
      // 单列 / 多列互斥：多列只是把 enableMultiSort 打开，点击追加不需要按 Shift。
      get enableMultiSort() {
        return multi;
      },
      // 关掉「必须按 Shift 才算追加」的默认推断：多列模式下直接点第二列就叠加。
      // enableMultiSort 为 false 时 getCanMultiSort 返回 false，这个事件不会被当成多列。
      isMultiSortEvent: () => true,
      manualSorting: false,
    },
    getRowId: (row) => row.id,
  });
</script>

{#snippet toolbar()}
  <div class="flex items-center gap-3 text-xs">
    <button
      type="button"
      class="shrink-0 whitespace-nowrap rounded border border-border px-2 py-1"
      onclick={() => {
        multi = !multi;
        table.setSorting([]);
      }}
    >
      {multi ? "多列排序" : "单列排序"}
    </button>
    <span class="text-muted-foreground">
      {multi
        ? "依次点击多个表头叠加排序，无需按 Shift。"
        : "点击表头切换升序 / 降序 / 取消，再次点击其他列会替换当前排序。"}
    </span>
  </div>
{/snippet}

<ExampleFrame>
  <Table {table} toolbar={toolbar} />
</ExampleFrame>
