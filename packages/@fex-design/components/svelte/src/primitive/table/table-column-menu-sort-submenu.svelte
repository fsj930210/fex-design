<script lang="ts">
  import { menuItemLabelClassName } from "@fex-design/components-styles/menu";
  import { cn } from "@fex-design/utils";
  import ArrowDownIcon from "../../icons/arrow-down.svelte";
  import ArrowUpIcon from "../../icons/arrow-up.svelte";
  import CheckIcon from "../../icons/check.svelte";
  import ChevronsUpDownIcon from "../../icons/chevrons-up-down.svelte";
  import { MenuItem, SubMenu, SubMenuContent, SubMenuTrigger } from "../menu";

  const sortOptions = [
    { value: "none", label: "No sort" },
    { value: "asc", label: "Ascending" },
    { value: "desc", label: "Descending" },
  ] as const;

  let { column }: { column: any } = $props();

  const state = $derived.by(() => {
    void column?.table?.store?.get?.();
    const sorted = (column?.getIsSorted?.() ?? false) as
      | false
      | "asc"
      | "desc";
    return {
      current: sorted || "none",
      canSort: Boolean(column?.getCanSort?.()),
    };
  });

  function select(value: "none" | "asc" | "desc") {
    if (value === "none") column?.clearSorting?.();
    else column?.toggleSorting?.(value === "desc");
  }
</script>

<SubMenu value="sort">
  <SubMenuTrigger disabled={!state.canSort}>
    {#if state.current === "asc"}
      <ArrowUpIcon
        class="size-4 shrink-0"
        aria-hidden="true"
      />
    {:else if state.current === "desc"}
      <ArrowDownIcon
        class="size-4 shrink-0"
        aria-hidden="true"
      />
    {:else}
      <ChevronsUpDownIcon
        class="size-4 shrink-0"
        aria-hidden="true"
      />
    {/if}
    <span class={menuItemLabelClassName}>Sort</span>
  </SubMenuTrigger>
  <SubMenuContent>
    {#each sortOptions as { value, label } (value)}
      <MenuItem
        value={`sort-${value}`}
        disabled={!state.canSort || value === state.current}
        onclick={() => select(value)}
      >
        {#if value === "asc"}
          <ArrowUpIcon
            class="size-4 shrink-0"
            aria-hidden="true"
          />
        {:else if value === "desc"}
          <ArrowDownIcon
            class="size-4 shrink-0"
            aria-hidden="true"
          />
        {:else}
          <ChevronsUpDownIcon
            class="size-4 shrink-0"
            aria-hidden="true"
          />
        {/if}
        <span class={cn(menuItemLabelClassName)}>{label}</span>
        {#if value === state.current}
          <CheckIcon class="size-4 shrink-0" aria-hidden="true" />
        {/if}
      </MenuItem>
    {/each}
  </SubMenuContent>
</SubMenu>
