<script lang="ts">
  import {
    tableCellClassName,
    tableCellEllipsisClassName,
  } from "@fex-design/components-styles/table";
  import { cn } from "@fex-design/utils";
  import { tableAlignClassName } from "./helpers/table-align";
  import type { TableCellProps } from "./table-elements.types";

  let {
    ellipsis = false,
    align,
    class: className,
    title,
    text,
    children,
    ...rest
  }: TableCellProps = $props();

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

<td
  {...rest}
  data-slot="table-cell"
  title={resolvedTitle}
  class={cn(tableCellClassName, align && tableAlignClassName(align), className)}
>
  {#if truncated}
    <span class={tableCellEllipsisClassName}>{@render children?.()}</span>
  {:else}
    {@render children?.()}
  {/if}
</td>
