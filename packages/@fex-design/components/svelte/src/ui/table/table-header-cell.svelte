<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { FlexRender } from "@tanstack/svelte-table";
  import {
    TableColumnResizeHandle,
    TableHead,
    getTableColumnAlignClassName,
    getTableColumnEllipsis,
    getTableColumnEllipsisTitle,
    getTableHeaderPinStyles,
  } from "@fex-design/svelte/primitive/table";
  import { cn } from "@fex-design/utils";
  import type { TableClassNames, TableHeadAttrs, TableStyles } from "./table-types";
  import { headerTitle, mergeStyles } from "./table-render-helpers";

  let {
    header,
    headerExtra,
    headerSpan,
    headerClassName,
    classNames,
    styles,
    triggerProps,
    elementAction,
  }: {
    header: any;
    headerExtra?: TableHeadAttrs | undefined;
    headerSpan?:
      | { colSpan?: number | undefined; rowSpan?: number | undefined; hidden?: boolean | undefined }
      | undefined;
    headerClassName: (header: any) => string | undefined;
    classNames?: TableClassNames | undefined;
    styles?: TableStyles | undefined;
    triggerProps?: Record<string, unknown> | undefined;
    elementAction?: ((node: HTMLElement) => { destroy(): void } | void) | undefined;
  } = $props();

  const ellipsis = $derived(getTableColumnEllipsis(header.column));
  const title = $derived(
    ellipsis && getTableColumnEllipsisTitle(header.column)
      ? headerTitle(header)
      : undefined,
  );
  const mergedStyle = $derived(
    mergeStyles(
      getTableHeaderPinStyles(header),
      styles?.head,
      headerExtra?.style,
    ),
  );
  const mergedClass = $derived(
    cn(
      headerClassName(header),
      getTableColumnAlignClassName(header.column),
      classNames?.head,
      headerExtra?.class,
    ),
  );
  const extraProps = $derived({
    ...(headerExtra as Record<string, unknown> | undefined),
    ...(triggerProps ?? {}),
  });
</script>

<TableHead
  {...extraProps}
  colspan={headerSpan?.colSpan ?? header.colSpan}
  rowspan={headerSpan?.rowSpan}
  {ellipsis}
  {title}
  style={mergedStyle}
  class={mergedClass}
  {elementAction}
>
  {#if !header.isPlaceholder}
    <FlexRender {header} />
    <TableColumnResizeHandle
      {header}
      class={classNames?.resizeHandle}
      style={styles?.resizeHandle}
    />
  {/if}
</TableHead>
