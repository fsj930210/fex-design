<script lang="ts" generics="TFeatures extends TableFeatures, TData extends RowData">
  import type { Component } from "svelte";
  import type {
    RowData,
    TableFeatures,
  } from "@tanstack/svelte-table";
  import {
    defaultColumnMenuActions,
    type TableColumnMenuAction,
    type TableColumnMenuActionKey,
  } from "./table-column-menu-actions";
  import type { TableColumnMenuContentProps } from "./table-column-menu-content.types";

  let {
    column,
    table,
    items,
    strategies,
    onAutosizeColumn,
    onAutosizeAll,
    autoSizeOptions,
  }: TableColumnMenuContentProps<TFeatures, TData> = $props();

  const defaultItems = Object.keys(
    defaultColumnMenuActions,
  ) as TableColumnMenuActionKey[];

  const resolvedItems = $derived.by(() => {
    const requested = items ?? defaultItems;
    const actions: TableColumnMenuAction<any, any>[] = [];
    for (const item of requested) {
      const action =
        typeof item === "string"
          ? (strategies?.[item] ??
            (defaultColumnMenuActions[
              item as TableColumnMenuActionKey
            ] as TableColumnMenuAction<any, any> | undefined))
          : (item as TableColumnMenuAction<any, any>);
      if (action) actions.push(action);
    }
    return actions;
  });

  const ctx = $derived({
    column,
    table,
    onAutosizeColumn,
    onAutosizeAll,
    autoSizeOptions,
  });
</script>

{#each resolvedItems as action (action.key)}
  {@const Action = action.render as unknown as Component<any>}
  <Action {...ctx} {...action.props} />
{/each}
