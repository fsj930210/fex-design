<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { tableEmptyClassName } from "@fex-design/components-styles/table";
  import {
    TableBody,
    TableCell,
    TableRow,
    TableVirtualBody,
  } from "@fex-design/svelte/primitive/table";
  import type { VirtualColumnWindow } from "@fex-design/core/table/use-table-options";
  import type {
    TableCellAttrs,
    TableClassNames,
    TableStyles,
    TableVirtualOptions,
  } from "./table-types";
  import { partClass } from "./table-render-helpers";
  import TableRenderRow from "./table-render-row.svelte";

  interface Props {
    table: any;
    bodyRows: readonly any[];
    leafColumns: readonly any[];
    cellClassName: (column: any) => string | undefined;
    empty?: string | Snippet | undefined;
    virtual?: boolean | TableVirtualOptions | undefined;
    classNames?: TableClassNames | undefined;
    styles?: TableStyles | undefined;
    onRow?: ((row: any, index: number) => HTMLAttributes<HTMLElement> | undefined) | undefined;
    onCell?: ((cell: any) => TableCellAttrs | undefined) | undefined;
    columnWindow?: VirtualColumnWindow | undefined;
  }

  let {
    table,
    bodyRows,
    leafColumns,
    cellClassName,
    empty,
    virtual,
    classNames,
    styles,
    onRow,
    onCell,
    columnWindow,
  }: Props = $props();

  const virtualOptions = $derived(
    typeof virtual === "object" ? virtual : undefined,
  );
</script>

{#snippet emptyRow()}
  <TableRow>
    <TableCell colspan={columnWindow?.virtualized ? undefined : leafColumns.length}>
      <div
        class={partClass("empty", tableEmptyClassName, classNames)}
        style={styles?.empty}
      >
        {#if empty !== undefined}
          {#if typeof empty === "string"}
            {empty}
          {:else}
            {@render empty()}
          {/if}
        {/if}
      </div>
    </TableCell>
  </TableRow>
{/snippet}

{#if virtual}
  {#if bodyRows.length === 0 && empty !== undefined}
    {@render emptyRow()}
  {:else}
    <TableVirtualBody
      items={bodyRows as any}
      columnCount={leafColumns.length}
      estimateSize={virtualOptions?.estimateSize}
      overscan={virtualOptions?.overscan}
      class={partClass("body", undefined, classNames)}
      style={styles?.body}
      getItemKey={(_, row: any) => row.id}
    >
      {#snippet children(row, index)}
        <TableRenderRow
          {table}
          {row}
          {index}
          rows={bodyRows}
          {classNames}
          {styles}
          {onRow}
          {onCell}
          {cellClassName}
          {columnWindow}
        />
      {/snippet}
    </TableVirtualBody>
  {/if}
{:else}
  <TableBody
    class={partClass("body", undefined, classNames)}
    style={styles?.body}
  >
    {#if bodyRows.length === 0 && empty !== undefined}
      {@render emptyRow()}
    {:else}
      {#each bodyRows as row, index (row.id)}
        <TableRenderRow
          {table}
          {row}
          {index}
          rows={bodyRows}
          {classNames}
          {styles}
          {onRow}
          {onCell}
          {cellClassName}
          {columnWindow}
        />
      {/each}
    {/if}
  </TableBody>
{/if}
