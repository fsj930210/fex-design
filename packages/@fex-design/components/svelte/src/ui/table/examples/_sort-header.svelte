<script lang="ts">
  import ArrowDownIcon from "@fex-design/svelte/icons/arrow-down.svelte";
  import ArrowUpIcon from "@fex-design/svelte/icons/arrow-up.svelte";
  import MoveDownIcon from "@fex-design/svelte/icons/move-down.svelte";
  import MoveUpIcon from "@fex-design/svelte/icons/move-up.svelte";
  import { TableColumnSortButton, type TableSortState } from "@fex-design/svelte/ui/table";

  let {
    label,
    column,
    variant = "default",
  }: {
    label: string;
    column: any;
    variant?: "default" | "icons" | "function";
  } = $props();
</script>

{#snippet stateIcon({ sorted }: TableSortState)}
  <span class="inline-flex items-center -space-x-1.5">
    <MoveUpIcon class={sorted === "asc" ? "size-3 text-primary" : "size-3 text-muted-foreground"} />
    <MoveDownIcon class={sorted === "desc" ? "size-3 text-primary" : "size-3 text-muted-foreground"} />
  </span>
{/snippet}
{#snippet ascIcon()}<ArrowUpIcon class="size-4" />{/snippet}
{#snippet descIcon()}<ArrowDownIcon class="size-4" />{/snippet}

<div class="flex items-center gap-1">
  <span>{label}</span>
  {#if variant === "icons"}
    <TableColumnSortButton {column} icon={{ asc: ascIcon, desc: descIcon }} />
  {:else if variant === "function"}
    <TableColumnSortButton {column} icon={stateIcon} />
  {:else}
    <TableColumnSortButton {column} />
  {/if}
</div>
