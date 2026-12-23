<script lang="ts">
  import {
    sortableTreeChildrenContainerId,
    sortableTreeClassNames as classNames,
    sortableTreeDefaultExpandedKeys,
    sortableTreeItems,
    sortableTreeParentOf as parentOf,
    sortableTreeRootContainerId,
    sortableTreeTitle,
  } from "@fex-design/docs-shared/sortable-demo";
  import {
    SortableItem,
    SortableOverlay,
    SortableRegion,
    SortableRoot,
  } from "@fex-design/svelte/primitive/sortable";
  import type {
    SortableDropContext,
    SortableItems,
  } from "@fex-design/svelte/primitive/sortable";
  import ChevronDownIcon from "@fex-design/svelte/icons/chevron-down";
  import { cn } from "@fex-design/utils";

  /**
   * 树形排序：和 UI 示例用同一套逻辑——不用组件库的 Tree，自己递归拼一棵简单的树。
   * 每层一个 SortableRegion，节点和它的子容器在同一个 DOM 单元里，
   * 所以拖父节点时整棵子树跟着换位。
   * 行区用 core 的实时预览顺序驱动，拖拽过程中就能看到让位与交换。
   */

  const rootContainerId = sortableTreeRootContainerId;
  const rowHeight = 32;
  const indent = 16;

  function depthOf(id: string): number {
    let depth = 0;
    let parent = parentOf[id] ?? null;
    while (parent) {
      depth += 1;
      parent = parentOf[parent] ?? null;
    }
    return depth;
  }

  const asRecord = (value: unknown) => value as Record<string, string[]>;

  let items = $state<Record<string, string[]>>({ ...sortableTreeItems });
  let expandedKeys = $state<readonly string[]>([
    ...sortableTreeDefaultExpandedKeys,
  ]);

  function toggle(id: string) {
    expandedKeys = expandedKeys.includes(id)
      ? expandedKeys.filter((key) => key !== id)
      : [...expandedKeys, id];
  }

  function onChange(next: SortableItems) {
    items = { ...asRecord(next) };
  }

  // 只在同一层里换位置：容器就是层级，跨层（含拖进自己的子孙）一律不放行。
  function canDrop({ snapshot }: SortableDropContext<SortableItems>) {
    return snapshot.activeContainerId === snapshot.overContainerId;
  }
</script>

<!-- 一行：箭头 + 标题，缩进按层级算。浮层复用同一行，只是不带交互。 -->
{#snippet row(
  id: string,
  depth: number,
  leaf: boolean,
  expanded: boolean,
  elevated: boolean,
  onToggle: (id: string) => void,
)}
  <div
    class={cn(classNames.row, elevated && classNames.overlayRow)}
    style="height:{rowHeight}px;margin-inline-start:{depth * indent}px"
  >
    {#if leaf}
      <span aria-hidden="true" class="size-5 shrink-0"></span>
    {:else}
      <button
        type="button"
        class="inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/50"
        aria-expanded={expanded}
        aria-label={"展开或收起 " + sortableTreeTitle(id)}
        onpointerdown={(event) => event.stopPropagation()}
        onclick={(event) => {
          event.stopPropagation();
          onToggle(id);
        }}
      >
        <ChevronDownIcon
          class="size-4 transition-transform {expanded ? '' : '-rotate-90'}"
        />
      </button>
    {/if}
    <span
      class="inline-flex min-w-0 w-max max-w-full items-center truncate rounded-md px-2 py-1 text-sm"
      >{sortableTreeTitle(id)}</span
    >
  </div>
{/snippet}

<!-- 一个节点：可拖动的行 + 它这一层的子容器，收起时不渲染子容器。 -->
{#snippet node(
  id: string,
  containerId: string,
  nodeItems: Record<string, string[]>,
  keys: readonly string[],
)}
  {@const childContainerId = sortableTreeChildrenContainerId(id)}
  {@const childIds = nodeItems[childContainerId] ?? []}
  {@const expanded = keys.includes(id)}
  <div class={classNames.node}>
    <SortableItem {id} {containerId} class={classNames.shell}>
      {@render row(
        id,
        depthOf(id),
        childIds.length === 0,
        expanded,
        false,
        toggle,
      )}
    </SortableItem>
    {#if expanded && childIds.length > 0}
      <SortableRegion
        containerId={childContainerId}
        class={classNames.children}
      >
        {#each childIds as childId (childId)}
          {@render node(childId, childContainerId, nodeItems, keys)}
        {/each}
      </SortableRegion>
    {/if}
  </div>
{/snippet}

<SortableRoot
  {items}
  {onChange}
  {canDrop}
  class={cn(classNames.tree, "w-full gap-0")}
>
  {#snippet children({ items: previewItems })}
    <SortableRegion
      containerId={rootContainerId}
      class={classNames.children}
    >
      {#each asRecord(previewItems)[rootContainerId] ?? [] as id (id)}
        {@render node(id, rootContainerId, asRecord(previewItems), expandedKeys)}
      {/each}
    </SortableRegion>
    <SortableOverlay class={classNames.overlayShell}>
      {#snippet children({ activeId })}
        {#if activeId}
          {@render row(
            String(activeId),
            depthOf(String(activeId)),
            true,
            false,
            true,
            toggle,
          )}
        {/if}
      {/snippet}
    </SortableOverlay>
  {/snippet}
</SortableRoot>
