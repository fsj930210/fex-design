<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@fex-design/utils";
  import type { VirtualColumnWindow } from "@fex-design/core/table/use-table-options";
  import { TableBody, TableCaption, TableCell, TableColumnVirtualizer, TableFooter, TableRoot, TableRow, type TableRootProps, type TableScrollOptions } from "@fex-design/svelte/primitive/table";
  import type { TableCellAttrs, TableClassNames, TableFooterConfig, TableHeadAttrs, TableStyles, TableVirtualOptions } from "./table-types";
  import { mergeStyles, usePinnedRowOffsets, partClass } from "./table-render-helpers";
  import { useTableRenderGeometry } from "./table-render-geometry";
  import TableHeaderRows from "./table-render-header.svelte";
  import TableRenderRow from "./table-render-row.svelte";
  import TableRenderBody from "./table-render-body.svelte";

  interface Props {
    table: any;
    scroll?: TableScrollOptions | undefined;
    loading?: TableRootProps["loading"] | undefined;
    empty?: string | Snippet | undefined;
    border?: boolean | undefined;
    striped?: boolean | undefined;
    density?: TableRootProps["density"] | undefined;
    sticky?: TableRootProps["sticky"] | undefined;
    hoverable?: boolean | undefined;
    onScroll?: TableRootProps["onScroll"] | undefined;
    caption?: string | Snippet | undefined;
    footer?: string | Snippet | TableFooterConfig | undefined;
    footerSticky?: boolean | undefined;
    virtual?: boolean | TableVirtualOptions | undefined;
    onRow?: ((row: any, index: number) => HTMLAttributes<HTMLElement> | undefined) | undefined;
    onHeaderRow?:
      | ((
          headerGroup: { headers: any[] },
          index: number,
        ) => HTMLAttributes<HTMLElement> | undefined)
      | undefined;
    onCell?: ((cell: any) => TableCellAttrs | undefined) | undefined;
    onHeaderCell?: ((header: any) => TableHeadAttrs | undefined) | undefined;
    headerMenu?: { table: any; items?: readonly string[] | undefined } | undefined;
    classNames?: TableClassNames | undefined;
    styles?: TableStyles | undefined;
  }

  let {
    table,
    scroll,
    loading,
    empty,
    border,
    striped,
    density,
    sticky,
    hoverable,
    onScroll,
    caption,
    footer,
    footerSticky,
    virtual,
    onRow,
    onHeaderRow,
    onCell,
    onHeaderCell,
    headerMenu,
    classNames,
    styles,
  }: Props = $props();

  // 组件实例方法（bind:this 拿到）：把内部 TableRoot 的命令式滚动暴露给外层 UI Table。
  let root: { scrollTo: (options: { top?: number; left?: number; behavior?: ScrollBehavior }) => void } | undefined = $state();
  export function scrollTo(options: { top?: number; left?: number; behavior?: ScrollBehavior }) {
    root?.scrollTo(options);
  }

  const geometry = $derived.by(() => useTableRenderGeometry(table));
  const leafColumns = $derived(geometry.leafColumns);
  const headerGroups = $derived(geometry.headerGroups);

  const columnVirtualOptions = $derived.by(() => {
    const options = typeof virtual === "object" ? virtual : undefined;
    const pinnedIndices = new Set<number>();
    leafColumns.forEach((column: any, index: number) => {
      if (column.getIsPinned?.()) pinnedIndices.add(index);
    });
    return {
      widths: leafColumns.map(
        (column: any) => column.getSize?.() ?? column.columnDef?.size ?? 150,
      ),
      enabled: Boolean(options?.columns),
      ...(typeof options?.columns === "object"
        ? { overscan: options.columns.overscan }
        : {}),
      pinnedIndices,
    };
  });

  function headerColumnIndex(header: any) {
    return leafColumns.findIndex((column: any) => column.id === header.column?.id);
  }

  const topRows = $derived.by(() => {
    void table?.store?.get?.();
    return ((table as any).getTopRows?.() ?? []) as any[];
  });
  const centerRows = $derived.by(() => {
    return ((table as any).getCenterRows?.() ?? []) as any[];
  });
  const bottomRows = $derived.by(() => {
    return ((table as any).getBottomRows?.() ?? []) as any[];
  });
  const hasPinnedRows = $derived(topRows.length + bottomRows.length > 0);
  const bodyRows = $derived(
    hasPinnedRows ? centerRows : table.getRowModel().rows,
  );

  let topBand = $state<HTMLTableSectionElement | null>(null);
  let bottomBand = $state<HTMLTableSectionElement | null>(null);
  let topOffsets = $state<number[]>([]);
  let bottomOffsets = $state<number[]>([]);

  $effect(() => {
    const count = topRows.length;
    const band = topBand;
    if (!band || count === 0) {
      topOffsets = [];
      return;
    }
    return usePinnedRowOffsets(band, (next) => {
      topOffsets = next;
    });
  });
  $effect(() => {
    const count = bottomRows.length;
    const band = bottomBand;
    if (!band || count === 0) {
      bottomOffsets = [];
      return;
    }
    return usePinnedRowOffsets(band, (next) => {
      bottomOffsets = next;
    });
  });

  function isFooterConfig(
    value: string | Snippet | TableFooterConfig,
  ): value is TableFooterConfig {
    return typeof value === "object" && value !== null && "rows" in value;
  }
</script>

{#snippet colGroup(columnWindow?: VirtualColumnWindow)}
  <colgroup>
    {#if columnWindow?.virtualized && columnWindow.leadingWidth > 0}
      <col aria-hidden="true" style={`width:${columnWindow.leadingWidth}px`} />
    {/if}
    {#each columnWindow?.virtualized ? leafColumns.slice(columnWindow.start, columnWindow.end) : leafColumns as column (column.id)}
      {@const size = column.getSize?.() ?? column.columnDef?.size}
      <col style={size ? `width:${size}px` : undefined} />
    {/each}
    {#if columnWindow?.virtualized && columnWindow.trailingWidth > 0}
      <col aria-hidden="true" style={`width:${columnWindow.trailingWidth}px`} />
    {/if}
  </colgroup>
{/snippet}



<TableRoot
  bind:this={root}
  class={partClass("table", undefined, classNames)}
  style={styles?.table}
  containerClassName={partClass("container", undefined, classNames)}
  containerStyle={styles?.container}
  {scroll}
  {loading}
  {border}
  {striped}
  {density}
  {sticky}
  {hoverable}
  {onScroll}
>
  <TableColumnVirtualizer {...columnVirtualOptions}>
    {#snippet children(columnWindow)}
  {#if caption !== undefined}
    <TableCaption
      class={partClass("caption", undefined, classNames)}
      style={styles?.caption}
    >
      {#if typeof caption === "string"}
        {caption}
      {:else}
        {@render caption()}
      {/if}
    </TableCaption>
  {/if}
  {@render colGroup(columnWindow)}
  <TableHeaderRows
    {table}
    {headerGroups}
    headerClassName={geometry.headerClassName}
    {onHeaderCell}
    {onHeaderRow}
    {headerMenu}
    {classNames}
    {styles}
    {columnWindow}
    {headerColumnIndex}
  />
  {#if topRows.length > 0}
  <TableBody
    bind:ref={topBand}
    class={partClass("body", undefined, classNames)}
    style={styles?.body}
  >
    {#each topRows as row, index (row.id)}
      <TableRenderRow
        {table}
        {row}
        {index}
        rows={topRows}
        pin={{ offsets: topOffsets, position: "top" }}
        {classNames}
        {styles}
        {onRow}
        {onCell}
        cellClassName={geometry.cellClassName}
        {columnWindow}
      />
    {/each}
  </TableBody>
  {/if}
  <TableRenderBody
    {table}
    {bodyRows}
    {leafColumns}
    cellClassName={geometry.cellClassName}
    {columnWindow}
    {empty}
    {virtual}
    {classNames}
    {styles}
    {onRow}
    {onCell}
  />
  {#if bottomRows.length > 0}
  <TableBody
    bind:ref={bottomBand}
    class={partClass("body", undefined, classNames)}
    style={styles?.body}
  >
    {#each bottomRows as row, index (row.id)}
      <TableRenderRow
        {table}
        {row}
        {index}
        rows={bottomRows}
        pin={{ offsets: bottomOffsets, position: "bottom" }}
        {classNames}
        {styles}
        {onRow}
        {onCell}
        cellClassName={geometry.cellClassName}
        {columnWindow}
      />
    {/each}
  </TableBody>
  {/if}
  {#if footer !== undefined}
    <TableFooter
      sticky={Boolean(footerSticky)}
      class={partClass("footer", undefined, classNames)}
      style={styles?.footer}
    >
      {#if isFooterConfig(footer)}
        {#each footer.rows as cells, rowIndex (rowIndex)}
          <TableRow class={footer.className} style={footer.style}>
            {#each cells as cell, cellIndex (cellIndex)}
              <TableCell
                colspan={cell.colSpan}
                class={cn(
                  cell.align === "end"
                    ? "text-end font-semibold"
                    : cell.align === "center"
                      ? "text-center"
                      : undefined,
                  cell.className,
                )}
                style={cell.style}
              >
                {#if cell.content !== undefined}
                  {#if typeof cell.content === "string"}
                    {cell.content}
                  {:else}
                    {@render cell.content()}
                  {/if}
                {/if}
              </TableCell>
            {/each}
          </TableRow>
        {/each}
      {:else if typeof footer === "string"}
        {footer}
      {:else}
        {@render footer()}
      {/if}
    </TableFooter>
  {/if}
    {/snippet}
  </TableColumnVirtualizer>
</TableRoot>
