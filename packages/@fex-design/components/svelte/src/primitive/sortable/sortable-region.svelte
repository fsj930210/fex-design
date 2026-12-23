<script lang="ts">
  import { cn } from "@fex-design/utils";
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { getContext } from "svelte";
  import {
    sortableContextKey,
    type SortableContextValue,
  } from "./sortable-context";

  interface SortableRegionProps extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children"
  > {
    /** 该区域在 items 里的容器 id。 */
    containerId: string;
    class?: string;
    children?: Snippet;
  }

  let {
    containerId,
    class: className,
    children,
    ...rest
  }: SortableRegionProps = $props();

  const { sortable } = getContext<SortableContextValue>(sortableContextKey);

  // 额外排序区域：同一个 Root 下可以有多个容器，跨容器拖拽由 core 处理。
  function region(node: HTMLElement) {
    return sortable.container(node, containerId);
  }
</script>

<div {...rest} use:region data-slot="sortable-region" class={cn(className)}>
  {@render children?.()}
</div>
