<script lang="ts">
  import {
    sortableDemoClassNames as classNames,
    sortableDemoIds,
  } from "@fex-design/docs-shared/sortable-demo";
  import {
    SortableItem,
    SortableOverlay,
    SortableRoot,
  } from "@fex-design/svelte/primitive/sortable";
  import type { SortableItems } from "@fex-design/svelte/primitive/sortable";
  import { cn } from "@fex-design/utils";

  let vertical = $state<string[]>([...sortableDemoIds]);
  let horizontal = $state<string[]>(sortableDemoIds.slice(0, 3));
  const ids = (value: SortableItems) => value as string[];
</script>

<div class={classNames.stack}>
  <section class="grid gap-2">
    <span class={classNames.columnTitle}>纵向（默认）：按 Y 轴判断换位</span>
    <SortableRoot
      items={vertical}
      class={classNames.list}
      onChange={(next) => (vertical = [...(next as string[])])}
    >
      {#snippet children({ items: previewItems })}
        {#each ids(previewItems) as id (id)}
          <SortableItem {id} class={classNames.row}>
            {id}
          </SortableItem>
        {/each}
      <SortableOverlay class={classNames.row}>
        {#snippet children({ activeId })}
          {activeId}
        {/snippet}
      </SortableOverlay>
      {/snippet}
    </SortableRoot>
  </section>
  <section class="grid gap-2">
    <span class={classNames.columnTitle}>横向：按 X 轴判断换位</span>
    <SortableRoot
      items={horizontal}
      axis="x"
      class={classNames.axis}
      onChange={(next) => (horizontal = [...(next as string[])])}
    >
      {#snippet children({ items: previewItems })}
        {#each ids(previewItems) as id (id)}
          <SortableItem {id} class={cn(classNames.row, classNames.axisItem)}>
            {id}
          </SortableItem>
        {/each}
      <SortableOverlay class={cn(classNames.row, classNames.axisItem)}>
        {#snippet children({ activeId })}
          {activeId}
        {/snippet}
      </SortableOverlay>
      {/snippet}
    </SortableRoot>
  </section>
</div>
