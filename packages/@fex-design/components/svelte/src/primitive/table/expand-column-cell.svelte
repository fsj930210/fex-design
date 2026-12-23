<script lang="ts">
  import ChevronDownIcon from "../../icons/chevron-down.svelte";
  import ChevronRightIcon from "../../icons/chevron-right.svelte";

  let { row, ariaLabel }: { row: any; ariaLabel: string } = $props();

  const state = $derived.by(() => {
    void row?.table?.store?.get?.();
    return {
      canExpand: row.getCanExpand(),
      expanded: row.getIsExpanded(),
    };
  });
</script>

{#if state.canExpand}
  <button
    type="button"
    aria-label={`${ariaLabel} ${row.id}`}
    aria-expanded={state.expanded}
    class="grid size-7 place-items-center rounded-sm text-muted-foreground transition-colors hover:bg-muted-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/50"
    onclick={() => row.getToggleExpandedHandler()()}
  >
    {#if state.expanded}
      <ChevronDownIcon class="size-4" />
    {:else}
      <ChevronRightIcon class="size-4" />
    {/if}
  </button>
{/if}
