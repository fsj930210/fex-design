<script lang="ts">
  import {
    sortableDemoClassNames as classNames,
    sortableDemoIds,
    sortableDemoRow,
  } from "@fex-design/docs-shared/sortable-demo";
  import { sortableItemClassName } from "@fex-design/components-styles/sortable";
  import { Button } from "@fex-design/svelte/primitive/button";
  import {
    arrayMove,
    createSortableAction,
  } from "@fex-design/svelte/primitive/sortable";
  import type {
    SortableControllerSnapshot,
    SortableItems,
  } from "@fex-design/svelte/primitive/sortable";
  import { cn } from "@fex-design/utils";
  import { onDestroy } from "svelte";

  let items = $state<string[]>([...sortableDemoIds]);
  const ids = (value: SortableItems) => value as string[];

  // 初始 options 不引用 snapshot，避免 sortable 与 snapshot 互相推导。
  function baseOptions() {
    return {
      items,
      onChange: (next: SortableItems) => (items = [...(next as string[])]),
    };
  }

  // 只用逻辑入口手写 DOM：不创建任何 Sortable 部件。
  const sortable = createSortableAction(baseOptions());
  let snapshot = $state(sortable.getSnapshot());

  $effect(() => {
    sortable.updateOptions({
      ...baseOptions(),
      onSnapshot: (next: SortableControllerSnapshot) => (snapshot = next),
    });
  });

  // snapshot.items 是 core 内部归一化后的 Record（{ default: [...] }），直接渲染会遍历不到项；
  // 预览项才是与外部 items 同形状的数据。依赖 snapshot 让外部改动和拖拽都能触发重算。
  const previewItems = $derived.by(() => {
    void snapshot;
    return ids(sortable.getPreviewItems());
  });

  onDestroy(() => sortable.destroy());

  function container(node: HTMLElement) {
    return sortable.container(node);
  }

  function item(node: HTMLElement, id: string) {
    return sortable.item(node, { id });
  }

  function shiftFirst() {
    items = arrayMove(items, 0, items.length - 1);
  }
</script>

<div class={classNames.stack}>
  <div use:container class={classNames.list}>
    {#each previewItems as id (id)}
      <div
        use:item={id}
        class={cn(sortableItemClassName, classNames.row)}
        data-active={sortable.getItemState(id).active || undefined}
      >
        <span class={classNames.rowTitle}>{sortableDemoRow(id).title}</span>
        <span class={classNames.rowMeta}>{sortableDemoRow(id).meta}</span>
      </div>
    {/each}
  </div>
  <div class="flex flex-wrap items-center gap-2">
    <Button variant="outlined" onclick={shiftFirst}>arrayMove(0 → 末位)</Button>
    <span class={classNames.feedback}>
      activeId={snapshot.activeId ?? "null"} / dragging={snapshot.dragging}
    </span>
  </div>
</div>
