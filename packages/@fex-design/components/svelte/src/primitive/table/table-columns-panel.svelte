<script lang="ts" generics="TFeatures extends TableFeatures, TData extends RowData">
  import type { RowData, TableFeatures } from "@tanstack/svelte-table";
  import {
    isColumnVisible,
    setColumnsVisibility,
  } from "@fex-design/core/table/column-visibility-model";
  import type { SortableDropContext, SortableDropEvent } from "@fex-design/core/sortable/types";
  import type { TreeKey, TreeOptions } from "@fex-design/core/tree/types";
  import { cn } from "@fex-design/utils";
  import { untrack, type Snippet } from "svelte";
  import { buttonClassName } from "@fex-design/components-styles/button";
  import { Popover, PopoverTrigger } from "../popover";
  import { useSortable, type UseSortableOptions } from "../sortable";
  import TableColumnsPanelContent from "./table-columns-panel-content.svelte";
  import { checkFeature, expansionFeature } from "../tree";
  import {
    GROUP_KEY_PREFIX,
    createPanelModel,
    expandSlotOrder,
    getColumnZone,
    getGroupLabel,
    getRootGroup,
    getSortableSlots,
    isGroupKey,
    type PanelTreeNode,
  } from "./table-columns-panel-helpers";
  import type { TableColumnsPanelProps } from "./table-columns-panel.types";

  let {
    table,
    trigger = "Columns",
    className,
    title = "Columns",
    searchPlaceholder = "Search columns…",
    showCheckbox = true,
    showHandle = true,
    enableReorder = true,
    canDrop,
    onChange,
    onDragStart,
    onDragMove,
    onDragOver,
    onDragEnd,
    onDragCancel,
  }: TableColumnsPanelProps<TFeatures, TData> = $props();

  let search = $state("");
  let activeIsGroup = $state(false);

  const columns = $derived.by(() => {
    void table.store?.get?.();
    return table.getAllLeafColumns() as any[];
  });
  const columnIds = $derived(columns.map((column) => column.id as string));
  const columnById = $derived(
    new Map(columns.map((column) => [column.id as string, column])),
  );
  const rootGroupIdByLeaf = $derived.by(() => {
    const map = new Map<string, string | undefined>();
    for (const column of columns) map.set(column.id, getRootGroup(column)?.id);
    return map;
  });
  const labelByGroupId = $derived.by(() => {
    const map = new Map<string, string>();
    for (const column of columns) {
      const root = getRootGroup(column);
      if (root && !map.has(root.id)) map.set(root.id, getGroupLabel(root));
    }
    return map;
  });
  const sortableSlots = $derived(
    getSortableSlots(columnIds, rootGroupIdByLeaf),
  );
  const visibleColumns = $derived(
    columns.filter((column) =>
      String(column.id).toLowerCase().includes(search.toLowerCase()),
    ),
  );

  const treeFeatures = [
    expansionFeature<PanelTreeNode>(),
    checkFeature<PanelTreeNode>({ mode: "cascade" }),
  ];

  const sortableOptions = {
    get items() {
      return sortableSlots;
    },
    get axis() {
      return "y" as const;
    },
    get reorderMode() {
      return "insert" as const;
    },
    get onDragStart() {
      return (event: { active: { id: unknown } }) => {
        activeIsGroup = isGroupKey(String(event.active.id));
        onDragStart?.(event as any);
      };
    },
    get onDragMove() {
      return onDragMove;
    },
    get onDragOver() {
      return onDragOver;
    },
    get canDrop() {
      return (context: SortableDropContext<string[]>) =>
        canDrop?.(context) ?? true;
    },
    get onChange() {
      return (nextSlots: string[]) => {
        const order = expandSlotOrder(
          nextSlots,
          rootGroupIdByLeaf,
          activeIsGroup,
        );
        (table as any)?.setColumnOrder?.(order);
        onChange?.(order);
      };
    },
    get onDrop() {
      return (event: SortableDropEvent<string[]>) => {
        const committed = expandSlotOrder(
          event.previewItems as string[],
          rootGroupIdByLeaf,
          activeIsGroup,
        );
        const pinning = (table as any).atoms?.columnPinning?.get?.() as
          | { start: string[]; end: string[] }
          | undefined;
        const overColumn = event.over
          ? columnById.get(String(event.over.id))
          : undefined;
        if (pinning && overColumn) {
          const activeId = String(event.active.id);
          const activeGroupId = isGroupKey(activeId)
            ? activeId.slice(GROUP_KEY_PREFIX.length)
            : null;
          const activeIds = activeGroupId
            ? committed.filter((id) => rootGroupIdByLeaf.get(id) === activeGroupId)
            : [activeId];
          const zoneById = new Map(
            columns.map((column) => [column.id, getColumnZone(column)]),
          );
          const overZone = getColumnZone(overColumn);
          for (const id of activeIds) zoneById.set(id, overZone);
          (table as any)?.setColumnPinning?.({
            start: committed.filter((id) => zoneById.get(id) === "start"),
            end: committed.filter((id) => zoneById.get(id) === "end"),
          });
        }
      };
    },
    get onDragEnd() {
      return (event: { active: { id: unknown } }) => {
        activeIsGroup = false;
        onDragEnd?.(event as any);
      };
    },
    get onDragCancel() {
      return (event: { active: { id: unknown } }) => {
        activeIsGroup = false;
        onDragCancel?.(event as any);
      };
    },
  } as UseSortableOptions<string[]>;

  const sortable = useSortable<string[]>(sortableOptions);
  const previewSlots = $derived(
    enableReorder ? (sortable.previewItems as string[]) : columnIds,
  );

  const panelModel = $derived.by(() =>
    createPanelModel({
      previewSlots,
      columnById,
      visibleColumns,
      rootGroupIdByLeaf,
      labelByGroupId,
      activeId: sortable.activeId,
    }),
  );
  const treeData = $derived(panelModel.treeData);
  const groupsByKey = $derived(panelModel.groupsByKey);
  const checkedKeys = $derived(panelModel.checkedKeys);

  const groupKeys = $derived(
    treeData.filter((node) => node.children).map((node) => String(node.key)),
  );
  let expandedKeys = $state<readonly TreeKey[]>([]);
  // 只在分组集合变化时补齐新分组，保留用户手动折叠的状态。
  $effect(() => {
    const keys = groupKeys;
    const known = new Set(keys);
    expandedKeys = untrack(() => {
      const previous = expandedKeys;
      const retained = previous.filter((key) => known.has(String(key)));
      const missing = keys.filter(
        (key) => !retained.some((existing) => String(existing) === key),
      );
      if (!missing.length && retained.length === previous.length) {
        return previous;
      }
      return missing.length ? [...retained, ...missing] : retained;
    });
  });

  function handleExpandedKeysChange(keys: readonly TreeKey[]) {
    expandedKeys = [...keys];
  }

  function handleCheckedKeysChange(keys: readonly TreeKey[]) {
    const checked = new Set(keys.map(String));
    const represented: any[] = [];
    for (const group of groupsByKey.values()) represented.push(...group.columns);
    for (const node of treeData) {
      if (!node.children) represented.push(columnById.get(String(node.key)));
    }
    const visibility: Record<string, boolean> = {};
    for (const column of represented) {
      if (!column) continue;
      visibility[column.id] = checked.has(column.id);
    }
    setColumnsVisibility(table as any, visibility);
  }

  const treeOptions = $derived({
    treeData,
    features: treeFeatures,
    expandedKeys,
    onExpandedKeysChange: handleExpandedKeysChange,
    checkedKeys,
    onCheckedKeysChange: handleCheckedKeysChange,
  } as TreeOptions<PanelTreeNode>);

  const dragOverlay = $derived.by(() => {
    if (!(enableReorder && sortable.dragging && sortable.activeId != null)) {
      return null;
    }
    const activeKey = String(sortable.activeId);
    const isGroupActive = isGroupKey(activeKey);
    const activeGroup = isGroupActive
      ? groupsByKey.get(activeKey)
      : undefined;
    const activeColumn = isGroupActive
      ? undefined
      : columnById.get(activeKey);
    const label = isGroupActive
      ? (activeGroup?.label ?? activeKey.slice(GROUP_KEY_PREFIX.length))
      : (activeColumn?.id ?? activeKey);
    const count = activeGroup
      ? `${activeGroup.columns.filter(isColumnVisible).length}/${activeGroup.columns.length}`
      : undefined;
    return {
      label,
      count: showCheckbox ? count : undefined,
      style: sortable.getOverlayStyle(),
    };
  });

</script>

<Popover placement="bottomLeft">
  {#snippet children()}
    <PopoverTrigger>
      {#snippet children(binding)}
        <button
          use:binding.action
          {...binding.props}
          type="button"
          data-slot="button"
          data-variant="outlined"
          class={cn(
            buttonClassName({ variant: "outlined" }),
            "rounded border-border px-2 py-1.5 text-sm",
            className,
          )}
        >
          {#if typeof trigger === "string"}
            {trigger}
          {:else}
            {@render trigger()}
          {/if}
        </button>
      {/snippet}
    </PopoverTrigger>
    <TableColumnsPanelContent
      {table}
      {title}
      {searchPlaceholder}
      bind:search
      {showCheckbox}
      {showHandle}
      {enableReorder}
      {sortable}
      {groupsByKey}
      {treeOptions}
      {dragOverlay}
    />
  {/snippet}
</Popover>
