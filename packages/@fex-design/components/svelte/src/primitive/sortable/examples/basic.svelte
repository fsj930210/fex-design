<script lang="ts">
  import {
    sortableDemoClassNames as classNames,
    sortableDemoIds,
    sortableDemoInitialHint,
  } from "@fex-design/docs-shared/sortable-demo";
  import {
    SortableItem,
    SortableOverlay,
    SortableRoot,
  } from "@fex-design/svelte/primitive/sortable";
  import type { SortableItems } from "@fex-design/svelte/primitive/sortable";

  let items = $state<string[]>([...sortableDemoIds]);
  let hint = $state(sortableDemoInitialHint);

  // 单容器场景的 items 就是 id 数组，这里收窄根组件给出的联合类型。
  const ids = (value: SortableItems) => value as string[];

  function onChange(next: SortableItems) {
    items = [...(next as string[])];
    hint = `当前顺序：${items.join("、")}`;
  }
</script>

<div class={classNames.stack}>
  <SortableRoot
    {items}
    {onChange}
    onDragStart={({ active }) => (hint = `正在拖动「${active.id}」`)}
    onDragCancel={({ reason }) => (hint = `已取消拖拽（${reason}）`)}
  >
    {#snippet children({ items: previewItems })}
      {#each ids(previewItems) as id (id)}
        <SortableItem {id} class={classNames.row}>{id}</SortableItem>
      {/each}
      <!-- 浮层与 Item 用同一份行样式：浮层是 item 的副本，样式共用一份才不会漂移。 -->
      <SortableOverlay class={classNames.row}>
        {#snippet children({ activeId })}{activeId}{/snippet}
      </SortableOverlay>
    {/snippet}
  </SortableRoot>
  <p class={classNames.feedback}>{hint}</p>
</div>
