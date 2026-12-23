<script lang="ts">
  import {
    sortableDemoBoard,
    sortableDemoClassNames as classNames,
  } from "@fex-design/docs-shared/sortable-demo";
  import {
    SortableItem,
    SortableOverlay,
    SortableRegion,
    SortableRoot,
  } from "@fex-design/svelte/primitive/sortable";
  import type { SortableItems } from "@fex-design/svelte/primitive/sortable";

  const columns = [
    { containerId: "todo", title: "待办" },
    { containerId: "done", title: "已完成" },
  ];

  let items = $state<Record<string, string[]>>({ ...sortableDemoBoard });
  const board = (value: SortableItems) => value as Record<string, string[]>;

  function onChange(next: SortableItems) {
    items = { ...(next as Record<string, string[]>) };
  }
</script>

<div class={classNames.stack}>
  <!-- 一个 Root 下多个 Region：跨容器拖拽由 core 统一处理，变更一次性给完整 items。 -->
  <SortableRoot {items} {onChange} class={classNames.board}>
    {#snippet children({ items: previewItems })}
      {#each columns as column (column.containerId)}
        <SortableRegion
          containerId={column.containerId}
          class={classNames.column}
        >
          <span class={classNames.columnTitle}>{column.title}</span>
          {#each board(previewItems)[column.containerId] ?? [] as id (id)}
            <SortableItem
              {id}
              containerId={column.containerId}
              class={classNames.row}
            >
              {id}
            </SortableItem>
          {/each}
        </SortableRegion>
      {/each}
      <SortableOverlay class={classNames.row}>
        {#snippet children({ activeId })}
          {activeId}
        {/snippet}
      </SortableOverlay>
    {/snippet}
  </SortableRoot>
  <p class={classNames.feedback}>
    待办 {items.todo?.length ?? 0} 项 / 已完成 {items.done?.length ?? 0} 项
  </p>
</div>
