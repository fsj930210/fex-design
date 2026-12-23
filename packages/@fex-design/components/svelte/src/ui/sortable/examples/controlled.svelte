<script lang="ts">
  import {
    sortableDemoClassNames as classNames,
    sortableDemoIds,
  } from "@fex-design/docs-shared/sortable-demo";
  import { Button } from "@fex-design/svelte/ui/button";
  import { Sortable } from "@fex-design/svelte/ui/sortable";
  import type { SortableItems } from "@fex-design/svelte/ui/sortable";

  interface EventLine {
    key: number;
    text: string;
  }

  let items = $state<string[]>([...sortableDemoIds]);
  let events = $state<EventLine[]>([]);
  let sequence = 0;

  function push(text: string) {
    sequence += 1;
    events = [{ key: sequence, text }, ...events].slice(0, 4);
  }

  function onChange(next: SortableItems) {
    items = [...(next as string[])];
    push(`change → ${items.join("、")}`);
  }

  function reset() {
    items = [...sortableDemoIds];
  }

  function reverse() {
    // oxlint-disable-next-line unicorn/no-array-reverse -- 先复制再反转，不修改原数组
    items = [...items].reverse();
  }
</script>

<div class={classNames.stack}>
  <div class="flex flex-wrap items-center gap-2">
    <Button variant="outlined" onclick={reset}>重置顺序</Button>
    <Button variant="outlined" onclick={reverse}>外部逆序</Button>
    <span class={classNames.feedback}>外部顺序：{items.join("、")}</span>
  </div>
  <Sortable
    {items}
    {onChange}
    onDragStart={({ active }) => push(`dragStart → ${active.id}`)}
    onDragOver={({ over }) => push(`dragOver → ${over ? over.id : "无"}`)}
    onDrop={({ over }) => push(`drop → ${over.id}`)}
    onDragEnd={({ dropped }) => push(`dragEnd → dropped=${dropped}`)}
    onDragCancel={({ reason }) => push(`dragCancel → ${reason}`)}
    classNames={{ item: classNames.row }}
  />
  <ul class={classNames.feedback}>
    {#if events.length === 0}
      <li>尚未发生拖拽事件</li>
    {/if}
    {#each events as event (event.key)}
      <li>{event.text}</li>
    {/each}
  </ul>
</div>

