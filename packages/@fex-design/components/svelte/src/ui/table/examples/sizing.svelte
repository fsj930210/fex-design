<script lang="ts">
  import { defaultTableFeatures, useTable, type ColumnDef } from "@fex-design/svelte/ui/table";
  import { Radio, RadioGroup } from "@fex-design/svelte/ui/radio";
  import { Table, getTableLeafColumns } from "@fex-design/svelte/ui/table";
  import { ExampleFrame, people, type TablePerson } from "./_table-example-utils";

  type ResizeMode = "onChange" | "onEnd";

  let resizeMode = $state<ResizeMode>("onChange");
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: "name", header: "Name", size: 220, minSize: 140 },
    { accessorKey: "department", header: "Department", size: 180 },
    { accessorKey: "status", header: "Status", enableResizing: false },
    { accessorKey: "progress", header: "Progress", size: 140 },
  ];
  // 读数与渲染共享同一个实例：Table 用外部 table prop，不再自建。
  const table = useTable({
    data: people,
    columns,
    getRowId: (row) => row.id,
    // 提交时机是 resizing feature 的 option，归进 columnResizing 组。
    columnResizing: {
      get columnResizeMode() {
        return resizeMode;
      },
    },
  });
  const sizes = $derived.by(() => {
    const leafColumns = getTableLeafColumns(table as any);
    return leafColumns
      .map((column: any) => `${column.id} ${Math.round(column.getSize())}px`)
      .join(" · ");
  });
</script>

<div class="w-full min-w-0 space-y-3">
  <div class="flex flex-wrap items-center gap-3 text-xs">
    <span class="text-muted-foreground">提交时机</span>
    <RadioGroup
      value={resizeMode}
      onChange={(value) => (resizeMode = value as ResizeMode)}
      orientation="horizontal"
    >
      <Radio value="onChange">拖动中（onChange）</Radio>
      <Radio value="onEnd">松手后（onEnd）</Radio>
    </RadioGroup>
    {#if resizeMode === "onEnd"}
      <span class="text-muted-foreground">拖动时显示预览宽度，松手后提交</span>
    {/if}
    <span class="text-muted-foreground">Status 列已禁用调整</span>
  </div>
  <p class="m-0 text-xs text-muted-foreground">{sizes}</p>
  <ExampleFrame>
    <Table {table} />
  </ExampleFrame>
</div>
