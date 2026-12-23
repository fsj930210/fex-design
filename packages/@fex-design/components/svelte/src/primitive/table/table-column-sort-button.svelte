<script lang="ts">
  import { cn } from "@fex-design/utils";
  import type { Snippet } from "svelte";
  import ArrowDownIcon from "../../icons/arrow-down.svelte";
  import ArrowUpIcon from "../../icons/arrow-up.svelte";
  import ChevronsUpDownIcon from "../../icons/chevrons-up-down.svelte";
  import { Button } from "../button";
  import type {
    TableColumnControlNode,
    TableColumnSortButtonProps,
    TableSortDirection,
    TableSortState,
  } from "./table-column-controls.types";

  let {
    column,
    style,
    icon,
    class: className,
  }: TableColumnSortButtonProps = $props();

  const model = $derived.by(() => {
    const api = column as any;
    // 排序状态在表状态原子/options 里；读 store 订阅变化。
    void api.table?.store?.get?.();
    if (!api.getCanSort?.()) return null;
    const sorted = (api.getIsSorted?.() ?? false) as false | TableSortDirection;
    const state: TableSortState = { sorted: sorted || "none" };
    const label =
      sorted === "asc"
        ? "Sorted ascending"
        : sorted === "desc"
          ? "Sorted descending"
          : "Sort column";
    return { sorted, state, label };
  });

  const iconNode = $derived.by(() => {
    if (typeof icon === "function" || icon === undefined) return undefined;
    if (!model) return undefined;
    return icon[model.state.sorted] as TableColumnControlNode | undefined;
  });
  const iconFunction = $derived(
    typeof icon === "function"
      ? (icon as Snippet<[TableSortState]>)
      : undefined,
  );
</script>

{#if model}
  <Button
    type="button"
    aria-label={model.label}
    variant="text"
    class={cn(
      "inline-grid size-7 place-items-center rounded hover:bg-muted-background",
      className,
    )}
    {style}
    onclick={(event) => (column as any).getToggleSortingHandler()?.(event)}
  >
    {#if iconFunction}
      {@render iconFunction(model.state)}
    {:else if iconNode !== undefined}
      {#if typeof iconNode === "string"}
        {iconNode}
      {:else}
        {@render iconNode()}
      {/if}
    {:else if model.sorted === "asc"}
      <ArrowUpIcon class="size-4" aria-hidden="true" />
    {:else if model.sorted === "desc"}
      <ArrowDownIcon class="size-4" aria-hidden="true" />
    {:else}
      <ChevronsUpDownIcon class="size-4" aria-hidden="true" />
    {/if}
  </Button>
{/if}
