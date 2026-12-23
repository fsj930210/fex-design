<script lang="ts">
  import {
    sortableDemoClassNames as classNames,
    sortableDemoIds,
    sortableDemoInitialHint,
  } from "@fex-design/docs-shared/sortable-demo";
  import { Sortable } from "@fex-design/svelte/ui/sortable";
  import type { SortableItems } from "@fex-design/svelte/ui/sortable";

  let items = $state<string[]>([...sortableDemoIds]);
  let hint = $state(sortableDemoInitialHint);

  function onChange(next: SortableItems) {
    items = [...(next as string[])];
    hint = `当前顺序：${items.join("、")}`;
  }
</script>

<div class={classNames.stack}>
  <Sortable
    {items}
    {onChange}
    onDragStart={({ active }) => (hint = `正在拖动「${active.id}」`)}
    onDragCancel={({ reason }) => (hint = `已取消拖拽（${reason}）`)}
    classNames={{ item: classNames.row }}
  />
  <p class={classNames.feedback}>{hint}</p>
</div>
