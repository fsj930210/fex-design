<script lang="ts">
  import { defaultTableFeatures, useTable, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Table } from "@fex-design/svelte/ui/table";
  import { ExampleFrame, type TablePerson } from "./_table-example-utils";


  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "department", header: "Department" },
    { accessorKey: "status", header: "Status" },
  ];

  const PAGE_SIZE = 8;
  const TOTAL = 40;

  function makePage(offset: number): TablePerson[] {
    return Array.from({ length: Math.min(PAGE_SIZE, TOTAL - offset) }, (_, index) => {
      const n = offset + index + 1;
      return {
        id: `sl-${n}`,
        name: `Person ${n}`,
        department: ["Engineering", "Platform", "Research"][n % 3]!,
        status: (["active", "paused", "invited"] as const)[n % 3]!,
        progress: (n * 7) % 100,
      };
    });
  }

  let rows = $state<TablePerson[]>(makePage(0));
  let loading = $state(false);
  let timer: ReturnType<typeof setTimeout> | null = null;
  const table = useTable({
    get data() {
      return rows;
    },
    columns,
    getRowId: (row) => row.id,
  });
  const hasMore = $derived(rows.length < TOTAL);

  const loadMore = () => {
    if (loading || !hasMore || timer) return;
    loading = true;
    timer = setTimeout(() => {
      rows = [...rows, ...makePage(rows.length)];
      loading = false;
      timer = null;
    }, 400);
  };
</script>

<div class="w-full min-w-0 space-y-2">
  <ExampleFrame>
    <Table
      {table}
      scroll={{ y: 240 }}
      {loading}
      onScroll={({ top, max }) => {
        if (max - top < 40) loadMore();
      }}
    />
  </ExampleFrame>
  <p class="text-xs text-muted-foreground">
    滚动到底部 40px 内触发加载，延迟 400ms 模拟请求；已加载 {rows.length}/{TOTAL} 行。onScroll 提供 top / max，触底阈值与 hasMore 是业务判断。
  </p>
</div>
