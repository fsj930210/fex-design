<script lang="ts" generics="TRow">
  import { createVirtualizer } from "@tanstack/svelte-virtual";
  import { untrack } from "svelte";
  import TableBody from "./table-body.svelte";
  import { useTableScrollViewport } from "./helpers/table-scroll-context";
  import type { TableVirtualBodyProps } from "./table-virtual-body.types";

  let {
    items,
    columnCount,
    estimateSize = 40,
    overscan = 6,
    getItemKey,
    children,
    class: className,
    ...rest
  }: TableVirtualBodyProps<TRow> = $props();

  const shell = useTableScrollViewport();
  const virtualizer = createVirtualizer({
    count: 0,
    getScrollElement: () => null,
    estimateSize: () => 40,
    overscan: 6,
  });
  // virtual-core 只在 scrollElement 引用变化时 observe 视口 rect/offset。首帧
  // getScrollElement 返回 null，之后 bind:element 就绪时引用从 null→元素，但
  // svelte-virtual 的 setOptions 内部 _willUpdate 读到的已是新元素、不会重新订阅，
  // scrollRect 永远 0×0、virtualItems 恒空。元素首次就绪时强制清掉再重挂一次。
  let remounted = false;

  // options 每次 prop 变化同步给 virtualizer；setOptions 会写回 store，
  // 所以放在 untrack 里，避免 effect 订阅自己写入的 store 形成循环。
  $effect(() => {
    const element = shell?.element ?? null;
    const count = items.length;
    const currentItems = items;
    const currentEstimate = estimateSize;
    const currentOverscan = overscan;
    const currentGetItemKey = getItemKey;
    untrack(() => {
      $virtualizer.setOptions({
        count,
        getScrollElement: () => element,
        enabled: Boolean(element),
        estimateSize: (index: number) =>
          typeof currentEstimate === "function"
            ? currentEstimate(index)
            : currentEstimate,
        getItemKey: (index: number) => {
          const item = currentItems[index];
          return item === undefined
            ? index
            : (currentGetItemKey?.(index, item) ?? index);
        },
        overscan: currentOverscan,
      });
      if (element && !remounted) {
        remounted = true;
        // 用 subscribe 拿到的原始实例操作：直接给 `$virtualizer` 的属性赋值会被
        // Svelte 编译成 store.set(...)，而这个 derived store 没有 set 方法。
        const unsub = virtualizer.subscribe((instance) => {
          (instance as any).cleanup();
          (instance as any).scrollElement = null;
          instance._willUpdate();
        });
        unsub();
      }
    });
  });

  export function scrollToIndex(
    index: number,
    options?: {
      align?: "start" | "center" | "end" | "auto";
      behavior?: ScrollBehavior;
    },
  ) {
    $virtualizer.scrollToIndex(index, options as never);
  }

  export function getVisibleRange() {
    const virtualItems = $virtualizer.getVirtualItems();
    return {
      start: virtualItems[0]?.index ?? 0,
      end: virtualItems[virtualItems.length - 1]?.index ?? -1,
    };
  }

  const hasShell = $derived(Boolean(shell?.element));
  const virtualItems = $derived($virtualizer.getVirtualItems());
  const paddingStart = $derived(virtualItems[0]?.start ?? 0);
  const lastVirtualItem = $derived(virtualItems[virtualItems.length - 1]);
  const paddingEnd = $derived(
    lastVirtualItem
      ? Math.max(0, $virtualizer.getTotalSize() - lastVirtualItem.end)
      : 0,
  );
  const colSpan = $derived(Math.max(1, columnCount));
</script>

<TableBody {...rest} class={className}>
  {#if hasShell}
    {#if paddingStart > 0}
      <tr aria-hidden="true">
        <td
          colspan={colSpan}
          style={`height:${paddingStart}px;padding:0;border:0`}
        ></td>
      </tr>
    {/if}
    {#each virtualItems as virtualItem (virtualItem.key)}
      {@const item = items[virtualItem.index]}
      {#if item !== undefined}
        {@render children(item, virtualItem.index)}
      {/if}
    {/each}
    {#if paddingEnd > 0}
      <tr aria-hidden="true">
        <td
          colspan={colSpan}
          style={`height:${paddingEnd}px;padding:0;border:0`}
        ></td>
      </tr>
    {/if}
  {:else}
    {#each items as item, index (getItemKey?.(index, item) ?? index)}
      {@render children(item, index)}
    {/each}
  {/if}
</TableBody>
