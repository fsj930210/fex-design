<script lang="ts" generics="TFeatures extends TableFeatures, TData extends RowData">
  import type { RowData, TableFeatures } from "@tanstack/svelte-table";
  import { cn } from "@fex-design/utils";
  import type { TableProps } from "./table-types";
  import { mergeStyles } from "./table-render-helpers";
  import RenderTable from "./table-render.svelte";
  import TablePagination from "./table-pagination.svelte";

  const DOM_PROP_KEYS = new Set([
    "id",
    "title",
    "role",
    "tabindex",
    "onclick",
    "ondblclick",
    "onmouseenter",
    "onmouseleave",
    "oncontextmenu",
    "onkeydown",
    "onkeyup",
    "onfocus",
    "onblur",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
  ]);

  const RENDER_PROP_KEYS = new Set([
    "loading",
    "scroll",
    "border",
    "striped",
    "density",
    "sticky",
    "hoverable",
    "caption",
    "footer",
    "footerSticky",
    "virtual",
  ]);

  let {
    table,
    toolbar,
    pagination,
    empty,
    classNames,
    styles,
    class: className,
    style,
    onRow,
    onHeaderRow,
    onCell,
    onHeaderCell,
    onScroll,
    contextMenu,
    ...renderProps
  }: TableProps<TFeatures, TData> = $props();

  // RenderTable 组件实例暴露命令式滚动，不接触内部视口。
  let renderTable:
    | { scrollTo: (options: { top?: number; left?: number; behavior?: ScrollBehavior }) => void }
    | undefined = $state();
  export function scrollTo(options: { top?: number; left?: number; behavior?: ScrollBehavior }) {
    renderTable?.scrollTo(options);
  }
  export function clearSelection() {
    (table as any).resetRowSelection?.();
  }
  export function clearSort() {
    (table as any).resetSorting?.();
  }
  export function clearFilter() {
    (table as any).resetColumnFilters?.();
    (table as any).setGlobalFilter?.(undefined);
  }

  const resolvedEmpty = $derived(empty === undefined ? "No data" : empty);

  const renderTableProps = $derived.by(() => {
    const out: Record<string, unknown> = {};
    const source = renderProps as Record<string, unknown>;
    for (const key of RENDER_PROP_KEYS) {
      if (key in source) out[key] = source[key];
    }
    return out;
  });

  const domProps = $derived.by(() => {
    const out: Record<string, unknown> = {};
    const source = renderProps as Record<string, unknown>;
    for (const key of Object.keys(source)) {
      if (
        DOM_PROP_KEYS.has(key) ||
        key.startsWith("data-") ||
        key.startsWith("aria-")
      ) {
        out[key] = source[key];
      }
    }
    return out;
  });

  const headerMenu = $derived(
    contextMenu
      ? {
          table,
          items: contextMenu === true ? undefined : contextMenu.items,
        }
      : undefined,
  );
</script>

<div
  data-slot="table-ui"
  class={cn("flex w-full min-w-0 flex-col gap-3", classNames?.root, className)}
  style={mergeStyles(styles?.root, style)}
  {...(domProps as Record<string, never>)}
>
  {#if toolbar !== undefined}
    <div
      data-slot="table-toolbar"
      class={classNames?.toolbar}
      style={styles?.toolbar}
    >
      {#if typeof toolbar === "string"}
        {toolbar}
      {:else}
        {@render toolbar()}
      {/if}
    </div>
  {/if}
  <RenderTable
    bind:this={renderTable}
    {table}
    empty={resolvedEmpty === false ? undefined : resolvedEmpty}
    {classNames}
    {styles}
    {...(renderTableProps as Record<string, never>)}
    {onRow}
    {onCell}
    {onHeaderCell}
    onHeaderRow={onHeaderRow}
    {headerMenu}
    onScroll={(position: { top: number; left: number; max: number }) => {
      onScroll?.(position);
    }}
  />
  {#if pagination}
    <TablePagination
      {table}
      options={pagination}
      className={classNames?.pagination}
      style={styles?.pagination}
    />
  {/if}
</div>
