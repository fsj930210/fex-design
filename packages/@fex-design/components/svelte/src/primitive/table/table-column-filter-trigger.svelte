<script lang="ts">
  import { cn } from "@fex-design/utils";
  import FunnelIcon from "../../icons/funnel.svelte";
  import { Button } from "../button";
  import { isColumnFilterActive } from "./helpers/table-filter-state";
  import type { TableColumnFilterTriggerProps } from "./table-column-controls.types";

  let {
    column,
    class: className,
    style,
    icon,
    onOpen,
  }: TableColumnFilterTriggerProps = $props();

  const model = $derived.by(() => {
    const api = column as any;
    void api.table?.store?.get?.();
    if (!api.getCanFilter?.()) return null;
    // 空字符串 / 空数组也是「未过滤」，由 isColumnFilterActive 统一判定。
    return { active: isColumnFilterActive(api.getFilterValue?.()) };
  });
</script>

{#if model}
  <Button
    type="button"
    aria-label={model.active ? "Filter column (active)" : "Filter column"}
    data-active={model.active ? "true" : undefined}
    variant="text"
    class={cn(
      "inline-grid size-7 place-items-center rounded hover:bg-muted-background data-[active=true]:text-primary",
      className,
    )}
    {style}
    onclick={() => onOpen?.(column)}
  >
    {#if icon !== undefined}
      {#if typeof icon === "string"}
        {icon}
      {:else}
        {@render icon()}
      {/if}
    {:else}
      <FunnelIcon
        class={cn("size-3.5", model.active && "fill-current")}
        aria-hidden="true"
      />
    {/if}
  </Button>
{/if}
