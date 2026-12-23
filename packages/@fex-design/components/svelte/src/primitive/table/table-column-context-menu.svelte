<script lang="ts" generics="TFeatures extends TableFeatures, TData extends RowData">
  import type { PopoverOpenAutoFocusEvent } from "@fex-design/core/popover/types";
  import type { RowData, TableFeatures } from "@tanstack/svelte-table";
  import { buttonClassName } from "@fex-design/components-styles/button";
  import { cn } from "@fex-design/utils";
  import MoreIcon from "../../icons/more.svelte";
  import {
    ContextMenuRoot,
    ContextMenuTrigger,
    ContextMenuContent,
  } from "../context-menu";
  import { PopoverPortal } from "../popover";
  import TableColumnMenuContent from "./table-column-menu-content.svelte";
  import type { TableColumnContextMenuProps } from "./table-column-context-menu.types";

  let {
    column,
    table,
    disabled = false,
    trigger,
    items,
    strategies,
    onAutosizeColumn,
    onAutosizeAll,
    autoSizeOptions,
  }: TableColumnContextMenuProps<TFeatures, TData> = $props();

  const menu = $derived({
    items,
    strategies,
    onAutosizeColumn,
    onAutosizeAll,
    autoSizeOptions,
  });

  function handleOpenAutoFocus(event: PopoverOpenAutoFocusEvent) {
    if (
      event.reason === "trigger-context-menu" &&
      event.originalEvent instanceof MouseEvent
    ) {
      event.originalEvent.preventDefault();
    }
  }
</script>

{#if !disabled}
  <ContextMenuRoot popoverProps={{ onOpenAutoFocus: handleOpenAutoFocus }}>
    <ContextMenuTrigger payload={{ column, table }}>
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
          {#if trigger === undefined}
            <MoreIcon class="size-4" aria-hidden="true" />
          {:else if typeof trigger === "string"}
            {trigger}
          {:else}
            {@render trigger()}
          {/if}
        </button>
      {/snippet}
    </ContextMenuTrigger>
    <PopoverPortal>
      <ContextMenuContent>
        <TableColumnMenuContent {column} {table} {...menu} />
      </ContextMenuContent>
    </PopoverPortal>
  </ContextMenuRoot>
{/if}
