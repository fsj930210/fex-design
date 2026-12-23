<script lang="ts">
  import { defaultTableFeatures, useTable } from "@fex-design/svelte/ui/table";
  import { Checkbox } from "@fex-design/svelte/ui/checkbox";
  import { Radio, RadioGroup } from "@fex-design/svelte/ui/radio";
  import {
  Table,
  TableColumnsPanel,
  useSortable,
} from "@fex-design/svelte/ui/table";
  import { cn } from "@fex-design/utils";
  import ColumnDragOverlay from "./_column-drag-overlay.svelte";
  import { createMotionTargets } from "./_motion-target";
  import { ExampleFrame } from "./_table-example-utils";
  import {
  COLUMN_META,
  INITIAL_ORDER,
  INITIAL_ZONES,
  columns,
  people,
  pinningFrom,
  zonesAfterDrop,
  canReorderColumnIds,
  type TableColumnDndMeta,
  type TableColumnZone,
  type TableCrossZoneMode,  COLUMN_DND_HINT,
} from "./_table-column-dnd";

  let message = $state(COLUMN_DND_HINT);
  let columnOrder = $state<string[]>([...INITIAL_ORDER]);
  // 组件默认自由；这里显式加限制，演示“用户真的需要限制时怎么加”。
  let restrictPinnedCrossing = $state(false);
  let restrictGroupSplitting = $state(false);
  let crossZoneMode = $state<TableCrossZoneMode>("insert");
  let zones = $state<Record<string, TableColumnZone>>({ ...INITIAL_ZONES });
  // 非响应式标记：只用于 onDragEnd 判断这次拖拽是否真的改动过顺序。
  let changed = false;
  let dropEnd: { activeId: string; overId: string } | null = null;

  function zoneName(zone: TableColumnZone) {
    return zone === "start" ? "左侧固定区" : zone === "end" ? "右侧固定区" : "中间滚动区";
  }

  // items 是「已提交顺序」，拖拽中保持不变；previewItems 只用于渲染，避免受控回流冲掉手势。
  const sortable = useSortable<string[]>({
    get items() {
      return columnOrder;
    },
    axis: "x",
    get reorderMode() {
      return crossZoneMode;
    },
    canDrop: (context) => {
      const activeId = context.snapshot.activeId;
      const overId = context.snapshot.overId;
      if (activeId && overId) dropEnd = { activeId: String(activeId), overId: String(overId) };
      const columnMetas: TableColumnDndMeta[] = COLUMN_META.map((meta) => ({
        ...meta,
        zone: zones[meta.id] ?? meta.zone,
      }));
      return canReorderColumnIds(context.items, columnMetas, {
        allowPinnedCrossing: !restrictPinnedCrossing,
        allowGroupSplitting: !restrictGroupSplitting,
        sourceOrder: columnOrder,
      });
    },
    onChange: (order) => {
      changed = true;
      columnOrder = order;
      message = COLUMN_DND_HINT;
    },
    onDrop: (event) => {
      if (restrictPinnedCrossing || !event.over) return;
      const id = String(event.active.id);
      const overId = String(event.over.id);
      const next = zonesAfterDrop(zones, id, overId, crossZoneMode);
      if (next === zones) return;
      const previous = zones;
      zones = next;
      message =
        crossZoneMode === "swap"
          ? `「${id}」与「${overId}」交换：${zoneName(previous[id]!)} ↔ ${zoneName(next[id]!)}。`
          : `「${id}」已移动到${zoneName(next[id]!)}。`;
    },
    onDragStart: (event) => {
      changed = false;
      message = COLUMN_DND_HINT;
    },
    onDragEnd: (event) => {
      if (changed) return;
      message = event.dropped
        ? `「${event.active.id}」被拒绝：当前勾选的限制不允许这个落点。`
        : COLUMN_DND_HINT;
    },
    onDragCancel: () => (message = COLUMN_DND_HINT),
  });

  // 拖拽中按落点语义预览分区：insert 只有 active 换区，swap 两者归属对调。
  const previewZones = $derived.by(() => {
    const activeId = sortable.activeId ? String(sortable.activeId) : null;
    const overId = sortable.overId ? String(sortable.overId) : null;
    return !restrictPinnedCrossing && activeId && overId && zones[overId]
      ? zonesAfterDrop(zones, activeId, overId, crossZoneMode)
      : zones;
  });

  // 关键：把预览顺序作为受控 state 交给表格，表头与表体一起按预览顺序重排。
  const table = useTable({
    data: people,
    columns,
    getRowId: (row) => row.id,
    // 拖拽预览作为受控 state，按切片归组。
    columnOrder: {
      get state() {
        return sortable.previewItems as string[];
      },
    },
    columnPinning: {
      get state() {
        return pinningFrom(sortable.previewItems as string[], previewZones);
      },
    },
  });

  const motion = createMotionTargets(sortable);

  function headerProps(header: any) {
    if (header.isPlaceholder || header.subHeaders?.length) return undefined;
    const id = String(header.column.id);
    const props = sortable.getItemProps(id);
    return {
      ...props,
      class: cn("cursor-grab touch-none select-none"),
      "data-slot": "table-head",
      "data-sortable-id": id,
    } as any;
  }

  function cellProps(cell: any) {
    const id = String(cell.column.id);
    return {
      ...motion(id),
      // active 列的表体由 core 统一弱化（与表头同一块投影），这里不再隐藏。
      style: sortable.getMotionStyle(id),
    } as any;
  }
</script>

<div class="w-full min-w-0 space-y-3">
  <div class="flex flex-wrap items-center gap-3 text-xs">
    <TableColumnsPanel {table} showCheckbox={false} onChange={(order) => (columnOrder = order)} />
    <Checkbox
      checked={restrictPinnedCrossing}
      onchange={(event) => (restrictPinnedCrossing = event.currentTarget.checked)}
    >
      限制跨越固定区
    </Checkbox>
    <Checkbox
      checked={restrictGroupSplitting}
      onchange={(event) => (restrictGroupSplitting = event.currentTarget.checked)}
    >
      限制拆分分组
    </Checkbox>
    <span class="ms-2 text-muted-foreground">跨区语义</span>
    <RadioGroup
      value={crossZoneMode}
      onChange={(value) => (crossZoneMode = value as TableCrossZoneMode)}
      orientation="horizontal"
    >
      <Radio value="insert">插入式（ag-grid）</Radio>
      <Radio value="swap">交换式</Radio>
    </RadioGroup>
  </div>
  <p class="text-xs text-muted-foreground">{message}</p>

  <ExampleFrame>
    <Table
      {table}
      scroll={{ x: 680 }}
      onHeaderCell={headerProps}
      onCell={cellProps}
    />
  </ExampleFrame>

  {#if sortable.activeId}
    <ColumnDragOverlay
      {table}
      columnId={String(sortable.activeId)}
      style={sortable.getOverlayStyle()}
    />
  {/if}

  <ul class="list-disc space-y-1 ps-5 text-xs text-muted-foreground">
    <li>
      <strong class="text-foreground">限制跨越固定区</strong>：勾选时列不能跨左侧固定区 / 中间滚动区 / 右侧固定区移动；取消后可拖入任意区，固定归属跟随落点。
    </li>
    <li>
      <strong class="text-foreground">限制拆分分组</strong>：勾选时同一分组的叶列必须相邻（status 插进 Identity 组内会被拒绝）；取消后可拆开分组。
    </li>
    <li>
      <strong class="text-foreground">跨区语义</strong>：insert 拖进哪个区就加入哪个区；swap 让被拖列与落点列互换位置与固定归属（例如 status 换到 name 的位置后 status 变固定、name 变回不固定）。
    </li>
    <li>
      <strong class="text-foreground">实时预览</strong>：拖拽中 previewItems 作为受控 columnOrder / columnPinning，表头与表体一起按预览顺序重排，FLIP motion 负责动画，松手才提交最终顺序。
    </li>
    <li>
      <strong class="text-foreground">分组 + 固定</strong>：Identity 组的 name 固定在左侧、department 留在中间，组头在两段各出现一次；顺序由 columnPinning 与 columnOrder 共同决定。
    </li>
    <li>
      <strong class="text-foreground">开关来源</strong>：以上限制都是示例自己实现的落点校验（canReorderColumnIds 写在示例 helper 里），组件本身不内建固定区或分组限制。
    </li>
  </ul>
</div>
