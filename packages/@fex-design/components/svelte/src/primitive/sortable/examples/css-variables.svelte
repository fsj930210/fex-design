<script lang="ts">
  import {
    sortableDemoClassNames as classNames,
    sortableDemoCssVariables,
    sortableDemoIds,
  } from "@fex-design/docs-shared/sortable-demo";
  import { Button } from "@fex-design/svelte/primitive/button";
  import {
    SortableItem,
    SortableOverlay,
    SortableRoot,
  } from "@fex-design/svelte/primitive/sortable";
  import type { SortableItems } from "@fex-design/svelte/primitive/sortable";

  let items = $state<string[]>([...sortableDemoIds]);
  let indigo = $state(false);
  const ids = (value: SortableItems) => value as string[];
  const presetStyle = $derived(
    Object.entries(sortableDemoCssVariables[indigo ? "indigo" : "violet"])
      .map(([name, value]) => name + ":" + value)
      .join(";"),
  );
</script>

<div class={classNames.stack}>
  <div class={classNames.presetRow}>
    <Button variant="outlined" onclick={() => (indigo = !indigo)}>
      切换为{indigo ? "紫色" : "靛蓝"}主题
    </Button>
    <span class={classNames.presetValue}>
      当前：{indigo ? "靛蓝" : "紫色"}；变量从 Root 继承到 Item 与 Overlay。
    </span>
  </div>
  <SortableRoot
    {items}
    style={presetStyle}
    onChange={(next) => (items = [...(next as string[])])}
  >
    {#snippet children({ items: previewItems })}
      {#each ids(previewItems) as id (id)}
        <SortableItem {id} class={classNames.row}>
          {id}
        </SortableItem>
      {/each}
      <!-- 浮层留在 Root 内，所以和 Item 拿到的是同一组变量。 -->
      <SortableOverlay class={classNames.row}>
        {#snippet children({ activeId })}
          {activeId}
        {/snippet}
      </SortableOverlay>
    {/snippet}
  </SortableRoot>
  <p class={classNames.feedback}>
    拖动任一项，变量统一改变背景、边框、圆角与文字颜色。
  </p>
</div>
