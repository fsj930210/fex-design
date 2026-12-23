<script lang="ts">
  import {
    sortableDemoClassNames as classNames,
    sortableDemoIds,
  } from "@fex-design/docs-shared/sortable-demo";
  import { Sortable } from "@fex-design/svelte/ui/sortable";
  import type { SortableItems } from "@fex-design/svelte/ui/sortable";
  import { cn } from "@fex-design/utils";

  let vertical = $state<string[]>([...sortableDemoIds]);
  let horizontal = $state<string[]>(sortableDemoIds.slice(0, 3));

  function onChange(target: "vertical" | "horizontal", next: SortableItems) {
    const list = [...(next as string[])];
    if (target === "vertical") vertical = list;
    else horizontal = list;
  }
</script>

<div class={classNames.stack}>
  <section class="grid gap-2">
    <span class={classNames.columnTitle}>纵向（默认）：按 Y 轴判断换位</span>
    <Sortable
      items={vertical}
      class={classNames.list}
      onChange={(next) => onChange("vertical", next)}
      classNames={{ item: classNames.row }}
    />
  </section>
  <section class="grid gap-2">
    <span class={classNames.columnTitle}>横向：按 X 轴判断换位</span>
    <Sortable
      items={horizontal}
      axis="x"
      class={classNames.axis}
      onChange={(next) => onChange("horizontal", next)}
      classNames={{ item: cn(classNames.row, classNames.axisItem) }}
    />
  </section>
</div>

