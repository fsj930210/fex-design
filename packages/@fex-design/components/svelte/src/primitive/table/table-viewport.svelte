<script lang="ts">
  import { cn } from "@fex-design/utils";
  import { setContext } from "svelte";
  import {
    ScrollbarBar,
    ScrollbarRoot,
    ScrollbarThumb,
    ScrollbarTrack,
    ScrollbarViewport,
  } from "../scrollbar";
  import {
    tableScrollKey,
    type TableScrollContextValue,
    type TableScrollToOptions,
  } from "./helpers/table-scroll-context";
  import {
    useTableHeaderOffset,
    tableHeaderHeightProperty,
  } from "./helpers/use-table-header-offset";
  import type { TableViewportProps } from "./table-viewport.types";

  let {
    children,
    height,
    overflowX = "auto",
    overflowY = "auto",
    class: className,
    style,
    ...rest
  }: TableViewportProps = $props();

  let rootElement = $state<HTMLDivElement | undefined>(undefined);
  let viewport = $state<HTMLDivElement | undefined>(undefined);
  const scrollTo = (options: TableScrollToOptions) => {
    viewport?.scrollTo(options);
  };
  const scrollContext: TableScrollContextValue = {
    get element() {
      return viewport ?? null;
    },
    scrollTo,
  };
  setContext(tableScrollKey, scrollContext);

  $effect(() => {
    const root = rootElement;
    if (!root) return;
    return useTableHeaderOffset(root);
  });

  const mergedStyle = $derived(
    [
      style,
      height === undefined
        ? undefined
        : `height:${typeof height === "number" ? `${height}px` : height}`,
    ]
      .filter(Boolean)
      .join(";") || undefined,
  );
</script>

<ScrollbarRoot
  {...rest}
  bind:element={rootElement}
  data-slot="table-viewport"
  overflow={{ x: overflowX, y: overflowY }}
  class={cn("relative", className)}
  style={mergedStyle}
>
  <ScrollbarViewport bind:element={viewport} class="h-full w-full">
    {@render children?.()}
  </ScrollbarViewport>
  <!-- 滚动条避开吸顶表头（z-30）和固定列（z-20），纵向滚动条从表头下方开始。 -->
  <ScrollbarBar axis="x" class="z-40">
    <ScrollbarTrack axis="x">
      <ScrollbarThumb axis="x" />
    </ScrollbarTrack>
  </ScrollbarBar>
  <ScrollbarBar
    axis="y"
    class="z-40"
    style={`top:var(${tableHeaderHeightProperty}, 0px)`}
  >
    <ScrollbarTrack axis="y">
      <ScrollbarThumb axis="y" />
    </ScrollbarTrack>
  </ScrollbarBar>
</ScrollbarRoot>
