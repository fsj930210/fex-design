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

  let items = $state<string[]>([...sortableDemoIds]);
  const ids = (value: SortableItems) => value as string[];

  function onChange(next: SortableItems) {
    items = [...(next as string[])];
  }
</script>

<div class={classNames.stack}>
  <SortableRoot {items} {onChange}>
    {#snippet children({ items: previewItems })}
      {#each ids(previewItems) as id (id)}
        <SortableItem {id} class={classNames.row}>
          {id}
        </SortableItem>
      {/each}
      <!-- 浮层留在 Root 内继承行样式与 CSS 变量；这里只额外加重阴影与描边。 -->
      <SortableOverlay class={cn(classNames.row, classNames.overlayLift)}>
        {#snippet children({ activeId })}
          {activeId}
        {/snippet}
      </SortableOverlay>
    {/snippet}
  </SortableRoot>
  <p class={classNames.feedback}>浮层复用行内容与行样式，只把阴影和描边加重一档</p>
</div>
