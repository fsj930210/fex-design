<script lang="ts">
  import { sortableItemClassName } from "@fex-design/components-styles/sortable";
  import type { SortableId } from "@fex-design/core/sortable/types";
  import { cn } from "@fex-design/utils";
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { getContext } from "svelte";
  import {
    sortableContextKey,
    styleToString,
    type SortableContextValue,
  } from "./sortable-context";

  interface SortableItemProps extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children"
  > {
    id: SortableId;
    containerId?: string;
    class?: string;
    children?: Snippet;
  }

  let {
    id,
    containerId = "default",
    class: className,
    children,
    ...rest
  }: SortableItemProps = $props();

  const { sortable, snapshot } =
    getContext<SortableContextValue>(sortableContextKey);

  function item(node: HTMLElement) {
    return sortable.item(node, { id, containerId });
  }

  const state = $derived.by(() => {
    void snapshot().motionVersion;
    return sortable.getItemState(id);
  });

  const coreStyle = $derived.by(() => {
    void snapshot().motionVersion;
    return styleToString(sortable.getItemStyle(id));
  });

  const mergedStyle = $derived.by(() => {
    const userStyle = rest.style;
    if (!userStyle) return coreStyle;
    const user =
      typeof userStyle === "string" ? userStyle : styleToString(userStyle);
    return `${user};${coreStyle}`;
  });
</script>

<div
  {...rest}
  use:item
  class={cn(sortableItemClassName, className)}
  style={mergedStyle}
  data-slot="sortable-item"
  data-sortable-id={id}
  data-sortable-container-id={containerId}
  data-active={state.active || undefined}
  data-dragging={state.dragging || undefined}
>
  {@render children?.()}
</div>
