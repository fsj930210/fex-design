<script lang="ts">
  import {
    sortableCustomRenderClassNames as ui,
    sortableCustomRenderDetail,
    sortableDemoIds,
    sortableDemoRow,
    sortableDemoTitles,
  } from "@fex-design/docs-shared/sortable-demo";
  import { Sortable } from "@fex-design/svelte/ui/sortable";
  import type { SortableItems } from "@fex-design/svelte/ui/sortable";

  let items = $state<string[]>([...sortableDemoIds]);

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

<!-- 已有 UI 零改造接入：卡片直接放进行内容，排序能力由 Sortable 包在外壳上 -->
{#snippet card({ id, index }: { id: string; index: number })}
  {@render taskCard(id, index + 1)}
{/snippet}

<div class={ui.stack}>
  <Sortable
    {items}
    {onChange}
    class={ui.list}
    classNames={{ item: ui.itemShell }}
    renderItem={card}
  />
  <p class={ui.feedback}>拖动卡片调整发布顺序：{sortableDemoTitles(items)}</p>
</div>
