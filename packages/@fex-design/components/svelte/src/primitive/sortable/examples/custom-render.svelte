<script lang="ts">
  import {
    sortableCustomRenderClassNames as ui,
    sortableCustomRenderDetail,
    sortableDemoIds,
    sortableDemoRow,
    sortableDemoTitles,
  } from "@fex-design/docs-shared/sortable-demo";
  import {
    SortableItem,
    SortableOverlay,
    SortableRoot,
  } from "@fex-design/svelte/primitive/sortable";
  import type { SortableItems } from "@fex-design/svelte/primitive/sortable";

  let items = $state<string[]>([...sortableDemoIds]);
  const ids = (value: SortableItems) => value as string[];

  function onChange(next: SortableItems) {
    items = [...(next as string[])];
  }
</script>

<!-- 业务系统里已有的卡片（真实项目中是独立 .svelte 组件）：
     只认 id / index，不 import 任何 Sortable API，也不知道自己会被拖拽。 -->
{#snippet taskCard(id: string, index: number)}
  <div class={ui.card}>
    <span class={ui.index}>{index}</span>
    <div class={ui.body}>
      <span class={ui.title}>{sortableDemoRow(id).title}</span>
      <span class={ui.description}>{sortableCustomRenderDetail(id).description}</span>
    </div>
    <span class={ui.status}>{sortableCustomRenderDetail(id).status}</span>
    <span class={ui.meta}>{sortableDemoRow(id).meta}</span>
  </div>
{/snippet}

<div class={ui.stack}>
  <SortableRoot {items} {onChange} class={ui.list}>
    {#snippet children({ items: previewItems })}
      {#each ids(previewItems) as id, i (id)}
        <!-- Item 只提供能力，已有卡片零改造接入 -->
        <SortableItem {id} class={ui.itemShell}>
          {@render taskCard(id, i + 1)}
        </SortableItem>
      {/each}
      <!-- 浮层沿用 itemShell 这层透明外壳，里面的卡片和行里是同一个组件 -->
      <SortableOverlay class={ui.itemShell}>
        {#snippet children({ activeId })}
          {@render taskCard(String(activeId), items.indexOf(String(activeId)) + 1)}
        {/snippet}
      </SortableOverlay>
    {/snippet}
  </SortableRoot>
  <p class={ui.feedback}>拖动卡片调整发布顺序：{sortableDemoTitles(items)}</p>
</div>
