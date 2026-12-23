<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import {
    TableHead,
    TableHeader,
    TableRow,
  } from "@fex-design/svelte/primitive/table";
  import type { VirtualColumnWindow } from "@fex-design/core/table/use-table-options";
  import { cn } from "@fex-design/utils";
  import { partClass, mergeStyles } from "./table-render-helpers";
  import TableHeaderCell from "./table-header-cell.svelte";
  import TableHeaderCellMenu from "./table-header-cell-menu.svelte";
  import type {
    TableClassNames,
    TableHeadAttrs,
    TableStyles,
  } from "./table-types";

  interface HeaderRowsProps {
    table: any;
    headerGroups: readonly { id: string; headers: any[] }[];
    headerClassName: (header: any) => string | undefined;
    onHeaderCell?: ((header: any) => TableHeadAttrs | undefined) | undefined;
    onHeaderRow?:
      | ((
          headerGroup: { headers: any[] },
          index: number,
        ) => HTMLAttributes<HTMLElement> | undefined)
      | undefined;
    headerMenu?: { table: any; items?: readonly string[] | undefined } | undefined;
    classNames?: TableClassNames | undefined;
    styles?: TableStyles | undefined;
    columnWindow?: VirtualColumnWindow | undefined;
    headerColumnIndex?: ((header: any) => number) | undefined;
  }

  let {
    table,
    headerGroups,
    headerClassName,
    onHeaderCell,
    onHeaderRow,
    headerMenu,
    classNames,
    styles,
    columnWindow,
    headerColumnIndex,
  }: HeaderRowsProps = $props();

  function spanOf(header: any) {
    const span = header.column?.columnDef?.meta?.span as
      | { colSpan?: number; rowSpan?: number; hidden?: boolean }
      | undefined;
    return span && typeof span === "object" ? span : undefined;
  }
</script>

<TableHeader
  class={partClass("header", undefined, classNames)}
  style={styles?.header}
>
  {#each headerGroups as group, groupIndex (group.id)}
    {@const rowExtra = onHeaderRow?.(group, groupIndex)}
    {@const visibleHeaders = group.headers.filter((header: any) => {
      if (spanOf(header)?.hidden === true || onHeaderCell?.(header)?.hidden === true) return false;
      if (!columnWindow?.virtualized || !headerColumnIndex) return true;
      const index = headerColumnIndex(header);
      return index >= columnWindow.start && index < columnWindow.end;
    })}
    <TableRow
      {...rowExtra}
      class={cn(
        partClass("headerRow", undefined, classNames),
        rowExtra?.class as string | undefined,
      )}
      style={mergeStyles(styles?.headerRow, rowExtra?.style)}
    >
      {#if columnWindow?.virtualized && columnWindow.leadingWidth > 0}
        <TableHead aria-hidden="true" style={`width:${columnWindow.leadingWidth}px;padding:0`} />
      {/if}
      {#each visibleHeaders as header, index (`${header.id}-${index}`)}
        {@const headerExtra = onHeaderCell?.(header)}
        {@const headerSpan = spanOf(header)}
        {#if headerMenu}
          <TableHeaderCellMenu
            column={header.column}
            table={headerMenu.table}
            items={headerMenu.items}
          >
            {#snippet children(triggerProps, elementAction)}
              <TableHeaderCell
                {header}
                {headerExtra}
                {headerSpan}
                {headerClassName}
                {classNames}
                {styles}
                {triggerProps}
                {elementAction}
              />
            {/snippet}
          </TableHeaderCellMenu>
        {:else}
          <TableHeaderCell
            {header}
            {headerExtra}
            {headerSpan}
            {headerClassName}
            {classNames}
            {styles}
          />
        {/if}
      {/each}
      {#if columnWindow?.virtualized && columnWindow.trailingWidth > 0}
        <TableHead aria-hidden="true" style={`width:${columnWindow.trailingWidth}px;padding:0`} />
      {/if}
    </TableRow>
  {/each}
</TableHeader>
