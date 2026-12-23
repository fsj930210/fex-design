<script lang="ts">
  import type { Snippet } from "svelte";
  import type { TreeOptions } from "@fex-design/core/tree/types";
  import {
    isColumnVisible,
    showAllColumns,
  } from "@fex-design/core/table/column-visibility-model";
  import { cn } from "@fex-design/utils";
  import GripVerticalIcon from "../../icons/grip-vertical.svelte";
  import SearchIcon from "../../icons/search.svelte";
  import { Button } from "../button";
  import { InputControl, InputPrefix, InputRoot } from "../input";
  import { PopoverContent } from "../popover";
  import { SortableHandle } from "../sortable";
  import {
    TreeCheckbox,
    TreeItem,
    TreeRoot,
    TreeTitle,
    TreeTrigger,
    TreeViewport,
  } from "../tree";
  import TableColumnsPanelOverlay from "./table-columns-panel-overlay.svelte";
  import type { PanelGroup, PanelTreeNode } from "./table-columns-panel-helpers";

  interface Props {
    table: any;
    title: string | Snippet;
    searchPlaceholder: string;
    search?: string;
    showCheckbox: boolean;
    showHandle: boolean;
    enableReorder: boolean;
    sortable: any;
    groupsByKey: ReadonlyMap<string, PanelGroup>;
    treeOptions: TreeOptions<PanelTreeNode>;
    dragOverlay:
      | { label: string; count?: string | undefined; style: string }
      | null;
  }

  let {
    table,
    title,
    searchPlaceholder,
    search = $bindable(""),
    showCheckbox,
    showHandle,
    enableReorder,
    sortable,
    groupsByKey,
    treeOptions,
    dragOverlay,
  }: Props = $props();
</script>

<PopoverContent class="w-72 p-2">
  <div class="mb-2 text-sm font-medium">
    {#if typeof title === "string"}
      {title}
    {:else}
      {@render title()}
    {/if}
  </div>
  <InputRoot value={search} onChange={(value) => (search = value)} class="mb-2">
    <InputPrefix>
      <SearchIcon class="size-4 text-muted-foreground" aria-hidden="true" />
    </InputPrefix>
    <InputControl
      placeholder={searchPlaceholder}
      aria-label={searchPlaceholder}
    />
  </InputRoot>
  <div {...sortable.getContainerProps()} class="max-h-64 overflow-y-auto">
    <TreeRoot options={treeOptions}>
      <TreeViewport>
        {#snippet children(item)}
          <TreeItem itemKey={item.key}>
            {#snippet children(state)}
              {@const itemKey = String(item.key)}
              {@const isGroup = !item.isLeaf}
              {@const group = groupsByKey.get(itemKey)}
              {@const visibleCount = group?.columns.filter(isColumnVisible).length ?? 0}
              {@const sortProps = enableReorder
                ? sortable.getItemProps(itemKey)
                : undefined}
              <div
                {...state.itemProps}
                {...sortProps}
                class={cn(state.itemProps.class, "pr-1")}
                style={[state.itemProps.style, sortProps?.style]
                  .filter(Boolean)
                  .join(";")}
              >
                {#if enableReorder && showHandle}
                  <SortableHandle
                    {...(sortable.getHandleProps(itemKey) as any)}
                    variant="text"
                    aria-label={isGroup
                      ? `Drag ${item.title}`
                      : `Drag ${itemKey}`}
                    class="inline-grid size-5 shrink-0 place-items-center p-0 text-muted-foreground"
                  >
                    <GripVerticalIcon class="size-3.5" aria-hidden="true" />
                  </SortableHandle>
                {/if}
                {#if isGroup}
                  <TreeTrigger itemKey={item.key} />
                {/if}
                {#if showCheckbox}
                  <TreeCheckbox
                    itemKey={item.key}
                    aria-label={isGroup
                      ? `Toggle ${item.title}`
                      : `Toggle ${itemKey}`}
                  />
                {/if}
                <TreeTitle class="min-w-0 flex-1 truncate text-sm">
                  {String(item.title)}
                </TreeTitle>
                {#if showCheckbox && group}
                  <span
                    class="ml-auto text-[10px] tabular-nums text-muted-foreground"
                  >
                    {visibleCount}/{group.columns.length}
                  </span>
                {/if}
              </div>
            {/snippet}
          </TreeItem>
        {/snippet}
      </TreeViewport>
    </TreeRoot>
  </div>
  {#if showCheckbox || enableReorder}
    <div class="mt-2 flex justify-between border-t border-border pt-2 text-xs">
      {#if showCheckbox}
        <Button
          type="button"
          variant="text"
          class="text-muted-foreground hover:text-foreground"
          onclick={() => showAllColumns(table)}
        >
          Show all
        </Button>
      {/if}
      {#if enableReorder}
        <Button
          type="button"
          variant="text"
          class="text-muted-foreground hover:text-foreground"
          onclick={() => table?.resetColumnOrder?.()}
        >
          Reset order
        </Button>
      {/if}
    </div>
  {/if}
  {#if dragOverlay}
    <TableColumnsPanelOverlay
      label={dragOverlay.label}
      count={dragOverlay.count}
      style={dragOverlay.style}
    />
  {/if}
</PopoverContent>
