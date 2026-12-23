<script lang="ts">
  import {
    tableHeadClassName,
    tableHeadEllipsisClassName,
  } from "@fex-design/components-styles/table";
  import { cn } from "@fex-design/utils";
  import { tableAlignClassName } from "./helpers/table-align";
  import type { TableHeadProps } from "./table-elements.types";

  function noopAction() {}
  let {
    ellipsis = false,
    align,
    class: className,
    title,
    text,
    children,
    elementAction = noopAction,
    ...rest
  }: TableHeadProps = $props();

  const truncated = $derived(Boolean(ellipsis));
  const withTitle = $derived(
    typeof ellipsis === "object" && ellipsis !== null
      ? ellipsis.title !== false
      : true,
  );
  const resolvedTitle = $derived(
    title ??
      (truncated && withTitle && text !== undefined
        ? String(text)
        : undefined),
  );
</script>

<th
  {...rest}
  use:elementAction
  data-slot="table-head"
  title={resolvedTitle}
  class={cn(tableHeadClassName, tableAlignClassName(align), className)}
>
  {#if truncated}
    <span class={tableHeadEllipsisClassName}>{@render children?.()}</span>
  {:else}
    {@render children?.()}
  {/if}
</th>
