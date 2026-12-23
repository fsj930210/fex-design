<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import {
    tablePinnedBottomRowEdgeClassName,
    tablePinnedRowClassName,
    tablePinnedTopRowEdgeClassName,
  } from "@fex-design/components-styles/table";
  import { cn } from "@fex-design/utils";
  import {
    getTableCellTreeIndentStyle,
    getTableTreeIndentPlan,
    toggleRowExpandByClick,
    type VirtualColumnWindow,
  } from "@fex-design/core/table/use-table-options";
  import { FlexRender } from "@tanstack/svelte-table";
  import {
    TableCell,
    TableRow,
    getTableColumnAlignClassName,
    getTableColumnEllipsis,
    getTableColumnEllipsisTitle,
    getTableColumnPinStyles,
    getTableOrderedLeafColumns,
    getTableVisibleCells,
  } from "@fex-design/svelte/primitive/table";
  import type { TableCellAttrs, TableClassNames, TableStyles } from "./table-types";
  import { cellTitle, mergeStyles } from "./table-render-helpers";

  interface Props {
    table: any;
    row: any;
    index: number;
    rows: readonly any[];
    pin?: { offsets: number[]; position: "top" | "bottom" } | undefined;
    classNames?: TableClassNames | undefined;
    styles?: TableStyles | undefined;
    onRow?: ((row: any, index: number) => HTMLAttributes<HTMLElement> | undefined) | undefined;
    onCell?: ((cell: any) => TableCellAttrs | undefined) | undefined;
    cellClassName: (column: any) => string | undefined;
    columnWindow?: VirtualColumnWindow | undefined;
  }

  let {
    table,
    row,
    index,
    rows,
    pin,
    classNames,
    styles,
    onRow,
    onCell,
    cellClassName,
    columnWindow,
  }: Props = $props();

  const rowExtra = $derived(onRow?.(row, index));
  // expandRowByClick：行点击切换展开；用户 onRow 的 onclick 与它共存
  const expandByClick = $derived(
    (table?.options as Record<string, unknown> | undefined)?.expandRowByClick === true,
  );
  // tree 缩进计划：展开列工厂写入 meta.treeIndent 锚点 + 第一个数据列；depth>0 的行自动缩进。
  const indentPlan = $derived(getTableTreeIndentPlan(getTableOrderedLeafColumns(table)));
  // 本文件的 mergeStyles 只拼字符串，把缩进样式对象转成 style 字符串。
  function indentStyle(row: any) {
    const indent = indentPlan
      ? getTableCellTreeIndentStyle(row, indentPlan)
      : undefined;
    return indent
      ? `padding-inline-start:${indent.paddingInlineStart}`
      : undefined;
  }
  function handleRowClick(event: MouseEvent) {
    (rowExtra?.onclick as ((event: MouseEvent) => void) | undefined)?.(event);
    toggleRowExpandByClick(
      table as { options: Record<string, unknown> },
      row,
      event,
    );
  }
  const cells = $derived.by(() => {
    void table?.store?.get?.();
    const all = getTableVisibleCells(table, row).filter(
      (cell: any) => onCell?.(cell)?.hidden !== true,
    );
    return columnWindow?.virtualized
      ? all.slice(columnWindow.start, columnWindow.end)
      : all;
  });

  const last = $derived(index === rows.length - 1);
  const rowClass = $derived(
    cn(
      pin
        ? cn(
            tablePinnedRowClassName,
            pin.position === "top"
              ? cn(last && tablePinnedTopRowEdgeClassName)
              : cn(index === 0 && tablePinnedBottomRowEdgeClassName),
          )
        : undefined,
      expandByClick && row.getCanExpand?.() ? "cursor-pointer" : undefined,
      classNames?.row,
      rowExtra?.class as string | undefined,
    ),
  );
  const rowStyle = $derived.by(() => {
    const pinStyle = !pin
      ? undefined
      : pin.position === "top"
        ? `top:calc(var(--table-header-height, 0px) + ${pin.offsets[index] ?? 0}px)`
        : `bottom:${pin.offsets[rows.length - 1 - index] ?? 0}px`;
    return mergeStyles(pinStyle, styles?.row, rowExtra?.style);
  });
</script>

<TableRow
  {...(rowExtra as Record<string, unknown> | undefined)}
  onclick={rowExtra?.onclick || expandByClick ? handleRowClick : undefined}
  data-state={row.getIsSelected?.() ? "selected" : undefined}
  data-pinned={row.getIsPinned?.() || undefined}
  class={rowClass}
  style={rowStyle}
>
  {#if columnWindow?.virtualized && columnWindow.leadingWidth > 0}
    <TableCell aria-hidden="true" style={`width:${columnWindow.leadingWidth}px;padding:0`} />
  {/if}
  {#each cells as cell (cell.id)}
    {@const cellExtra = onCell?.(cell)}
    {@const cellSpan = onCell?.(cell)}
    {@const ellipsis = getTableColumnEllipsis(cell.column)}
    <TableCell
      {...(cellExtra as Record<string, unknown> | undefined)}
      colspan={cellSpan?.colSpan}
      rowspan={cellSpan?.rowSpan}
      {ellipsis}
      title={ellipsis && getTableColumnEllipsisTitle(cell.column)
        ? cellTitle(cell)
        : undefined}
      style={mergeStyles(
        getTableColumnPinStyles(cell.column),
        indentPlan?.columnIds.has(cell.column.id) ? indentStyle(cell.row) : undefined,
        styles?.cell,
        cellExtra?.style,
      )}
      class={cn(
        cellClassName(cell.column),
        getTableColumnAlignClassName(cell.column),
        classNames?.cell,
        cellExtra?.class,
      )}
    >
      <FlexRender {cell} />
    </TableCell>
  {/each}
  {#if columnWindow?.virtualized && columnWindow.trailingWidth > 0}
    <TableCell aria-hidden="true" style={`width:${columnWindow.trailingWidth}px;padding:0`} />
  {/if}
</TableRow>
