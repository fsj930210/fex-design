<script lang="ts">
  import {
    sortableDemoClassNames as classNames,
    sortableDemoHandleSlot,
    sortableDemoIds,
    sortableDemoRow,
  } from "@fex-design/docs-shared/sortable-demo";
  import GripVerticalIcon from "@fex-design/svelte/icons/grip-vertical.svelte";
  import {
    SortableHandle,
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

<!-- 行内容：把手在行首 / 行中 / 行尾完全由这段排版决定。
     组件不知道把手在哪，所以同一个列表里三种位置可以同时存在。 -->
{#snippet handleRow(id: string)}
  {#if sortableDemoHandleSlot(id) === "start"}
    <SortableHandle
      class={classNames.handle}
      aria-label={`拖动 ${sortableDemoRow(id).title} 调整顺序`}
    >
      <GripVerticalIcon class="size-4" />
    </SortableHandle>
    <span class={classNames.rowTitle}>{sortableDemoRow(id).title}</span>
    <span class={classNames.rowSpacer} />
    <span class={classNames.rowMeta}>{sortableDemoRow(id).meta}</span>
  {:else if sortableDemoHandleSlot(id) === "middle"}
    <span class={classNames.rowTitle}>{sortableDemoRow(id).title}</span>
    <span class={classNames.rowSpacer} />
    <SortableHandle
      class={classNames.handle}
      aria-label={`拖动 ${sortableDemoRow(id).title} 调整顺序`}
    >
      <GripVerticalIcon class="size-4" />
    </SortableHandle>
    <span class={classNames.rowSpacer} />
    <span class={classNames.rowMeta}>{sortableDemoRow(id).meta}</span>
  {:else}
    <span class={classNames.rowTitle}>{sortableDemoRow(id).title}</span>
    <span class={classNames.rowSpacer} />
    <span class={classNames.rowMeta}>{sortableDemoRow(id).meta}</span>
    <SortableHandle
      class={classNames.handle}
      aria-label={`拖动 ${sortableDemoRow(id).title} 调整顺序`}
    >
      <GripVerticalIcon class="size-4" />
    </SortableHandle>
  {/if}
{/snippet}

<div class={classNames.stack}>
  <!-- activation 是允许集合：只写 handle 时，item 其他位置不响应拖拽。 -->
  <SortableRoot {items} {onChange} activation={["handle"]}>
    {#snippet children({ items: previewItems })}
      {#each ids(previewItems) as id (id)}
        <SortableItem {id} class={cn(classNames.row, classNames.handleRow)}>
          {@render handleRow(id)}
        </SortableItem>
      {/each}
      <!-- 浮层复用同一段行内容与同一份行样式，改排版也不会和 item 脱节。 -->
      <SortableOverlay class={cn(classNames.row, classNames.handleRow)}>
        {#snippet children({ activeId })}
          {@render handleRow(String(activeId))}
        {/snippet}
      </SortableOverlay>
    {/snippet}
  </SortableRoot>
  <p class={classNames.feedback}>
    只有把手可以拖拽，顺序：{items.join("、")}
  </p>
</div>
