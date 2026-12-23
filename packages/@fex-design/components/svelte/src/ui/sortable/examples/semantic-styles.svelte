<script lang="ts">
  import { sortableDemoIds } from "@fex-design/docs-shared/sortable-demo";
  import { Sortable, SortableHandle } from "@fex-design/svelte/ui/sortable";
  import type { SortableItems } from "@fex-design/svelte/ui/sortable";

  let items = $state<string[]>([...sortableDemoIds]);

  function onChange(next: SortableItems) {
    items = [...(next as string[])];
  }
</script>

{#snippet row({ id }: { id: string })}
  {id}
  <SortableHandle />
{/snippet}

<div class="grid w-full gap-3">
  <Sortable
    {items}
    {onChange}
    classNames={{
      root: "rounded-lg bg-violet-50/60 p-2",
      item: "bg-white ring-1 ring-violet-200",
      handle: "text-violet-500",
      overlay: "bg-white ring-1 ring-violet-300",
    }}
    styles={{
      item: "border-radius: 0.75rem",
      overlay: "border-radius: 0.75rem",
    }}
    renderItem={row}
  />
  <p class="text-muted-foreground text-xs">
    classNames 与 styles 分别作用于 root、item、handle、overlay。
  </p>
</div>
