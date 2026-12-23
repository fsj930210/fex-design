<script lang="ts">
  import {
    sortableDemoClassNames as classNames,
    sortableDemoIds,
  } from "@fex-design/docs-shared/sortable-demo";
  import { Sortable } from "@fex-design/svelte/ui/sortable";
  import type { SortableItems } from "@fex-design/svelte/ui/sortable";
  import { cn } from "@fex-design/utils";

  let items = $state<string[]>([...sortableDemoIds]);

  function onChange(next: SortableItems) {
    items = [...(next as string[])];
  }
</script>

<div class={classNames.stack}>
  <!-- 不给 overlay 就自动沿用 item 样式；这里额外加重一档，演示 overlay 可以单独覆盖。 -->
  <Sortable
    {items}
    {onChange}
    classNames={{ item: classNames.row, overlay: cn(classNames.row, classNames.overlayLift) }}
  />
  <p class={classNames.feedback}>浮层复用行内容与行样式，只把阴影和描边加重一档</p>
</div>

