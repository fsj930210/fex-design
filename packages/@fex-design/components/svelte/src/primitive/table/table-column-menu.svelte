<script lang="ts" generics="TFeatures extends TableFeatures, TData extends RowData">
  import type { RowData, TableFeatures } from "@tanstack/svelte-table";
  import { buttonClassName } from "@fex-design/components-styles/button";
  import { cn } from "@fex-design/utils";
  import MoreIcon from "../../icons/more.svelte";
  import {
    DropdownRoot,
    DropdownTrigger,
    DropdownPortal,
    DropdownContent,
  } from "../dropdown";
  import TableColumnMenuContent from "./table-column-menu-content.svelte";
  import type { TableColumnMenuProps } from "./table-column-context-menu.types";

  let {
    column,
    table,
    disabled = false,
    children: childrenContent,
    popoverProps,
    items,
    strategies,
    onAutosizeColumn,
    onAutosizeAll,
    autoSizeOptions,
  }: TableColumnMenuProps<TFeatures, TData> = $props();

  const menu = $derived({
    items,
    strategies,
    onAutosizeColumn,
    onAutosizeAll,
    autoSizeOptions,
  });
</script>

{#if !disabled}
  <DropdownRoot {disabled} {popoverProps}>
    <DropdownTrigger>
      {#snippet children(binding)}
        <button
          use:binding.action
          {...binding.props}
          type="button"
          data-slot="button"
          data-variant="text"
          class={cn(buttonClassName({ variant: "text" }), "size-7 p-0")}
          aria-label="Column actions"
        >
          {#if childrenContent === undefined}
            <MoreIcon class="size-4" aria-hidden="true" />
          {:else if typeof childrenContent === "string"}
            {childrenContent}
          {:else}
            {@render childrenContent()}
          {/if}
        </button>
      {/snippet}
    </DropdownTrigger>
    <DropdownPortal>
      <DropdownContent>
        <TableColumnMenuContent {column} {table} {...menu} />
      </DropdownContent>
    </DropdownPortal>
  </DropdownRoot>
{/if}
