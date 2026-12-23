<script lang="ts">
  import type { PopoverOpenAutoFocusEvent } from "@fex-design/core/popover/types";
  import type { Snippet } from "svelte";
  import {
    ContextMenuContent,
    ContextMenuRoot,
    ContextMenuTrigger,
  } from "@fex-design/svelte/primitive/context-menu";
  import { PopoverPortal } from "@fex-design/svelte/primitive/popover";
  import { TableColumnMenuContent } from "@fex-design/svelte/primitive/table";

  let {
    column,
    table,
    items,
    children: renderChildren,
  }: {
    column: any;
    table: any;
    items?: readonly string[] | undefined;
    children: Snippet<
      [
        Record<string, unknown>,
        ((element: HTMLElement) => { destroy(): void } | void) | undefined,
      ]
    >;
  } = $props();

  function omitType(props: Record<string, unknown> | undefined) {
    if (!props) return {};
    const { type: _type, ...rest } = props;
    return rest;
  }

  function handleOpenAutoFocus(event: PopoverOpenAutoFocusEvent) {
    if (
      event.reason === "trigger-context-menu" &&
      event.originalEvent instanceof MouseEvent
    ) {
      event.originalEvent.preventDefault();
    }
  }
</script>

<ContextMenuRoot popoverProps={{ onOpenAutoFocus: handleOpenAutoFocus }}>
  <ContextMenuTrigger payload={{ column, table }}>
    {#snippet children(binding)}
      {@render renderChildren(
        omitType(binding.props as Record<string, unknown>),
        binding.action,
      )}
    {/snippet}
  </ContextMenuTrigger>
  <PopoverPortal>
    <ContextMenuContent>
      <TableColumnMenuContent
        {column}
        {table}
        items={items as any}
      />
    </ContextMenuContent>
  </PopoverPortal>
</ContextMenuRoot>
