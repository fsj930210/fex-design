<script lang="ts">
  import {
    paginationEllipsisClassName,
    paginationEllipsisJumpIconClassName,
    paginationEllipsisMoreClassName,
  } from "@fex-design/components-styles/pagination";
  import { getPaginationContext } from "./context";
  import { cn } from "@fex-design/utils";
  import type { HTMLAttributes } from "svelte/elements";
  import MoreIcon from "@fex-design/svelte/icons/more.svelte";
  import ChevronsLeftIcon from "@fex-design/svelte/icons/chevrons-left.svelte";
  import ChevronsRightIcon from "@fex-design/svelte/icons/chevrons-right.svelte";
  type Props = HTMLAttributes<HTMLSpanElement> & { direction?: "prev" | "next" | undefined };
  let {
    class: className,
    children,
    direction,
    onclick,
    ...rest
  }: Props = $props();
  const { size, snapshot, controller } = getPaginationContext();
  let interactive = $derived(direction !== undefined && !snapshot().disabled);
  let jumpLabel = $derived(
    direction === "prev" ? snapshot().labels.jumpPrev : snapshot().labels.jumpNext,
  );
</script>

{#if interactive}
  <button
    {...rest}
    type="button"
    data-slot="pagination-ellipsis"
    data-jump={direction}
    aria-label={rest["aria-label"] ?? jumpLabel}
    class={cn(paginationEllipsisClassName({ size: size(), interactive: true }), className)}
    onclick={(event) => {
      onclick?.(event as unknown as MouseEvent & { currentTarget: HTMLSpanElement });
      if (!event.defaultPrevented) controller.jumpPages(direction!);
    }}
  >
    <span class={paginationEllipsisMoreClassName}>{#if children}{@render children()}{:else}<MoreIcon />{/if}</span>
    <span class={paginationEllipsisJumpIconClassName}>
      {#if direction === "prev"}<ChevronsLeftIcon />{:else}<ChevronsRightIcon />{/if}
    </span>
  </button>
{:else}
  <span
    {...rest}
    aria-hidden="true"
    data-slot="pagination-ellipsis"
    class={cn(paginationEllipsisClassName({ size: size() }), className)}
  >
    {#if children}{@render children()}{:else}<MoreIcon />{/if}
  </span>
{/if}
