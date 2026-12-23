<script lang="ts">
  import {
    DropdownContent,
    DropdownPortal,
    DropdownRoot,
    DropdownTrigger,
  } from "@fex-design/svelte/primitive/dropdown";
  import { TableColumnMenuContent } from "@fex-design/svelte/primitive/table";
  import MoreIcon from "../../../icons/more.svelte";

  let {
    label,
    column,
    table,
    strategies,
    items,
  }: {
    label: string;
    column: any;
    table: any;
    strategies: any;
    items: readonly string[];
  } = $props();
</script>

<div class="flex items-center gap-1">
  <span>{label}</span>
  <DropdownRoot>
    <DropdownTrigger>
      {#snippet children(binding)}
        <button
          use:binding.action
          {...binding.props}
          type="button"
          aria-label={`${column.id} 列操作`}
          class="size-6 inline-flex items-center justify-center"
        >
          <MoreIcon class="size-4" />
        </button>
      {/snippet}
    </DropdownTrigger>
    <DropdownPortal>
      <DropdownContent>
        <TableColumnMenuContent {column} {table} {items} {strategies} />
      </DropdownContent>
    </DropdownPortal>
  </DropdownRoot>
</div>
