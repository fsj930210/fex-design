<script lang="ts">
  import type { PaginationChangeDetails, PaginationSnapshot } from "@fex-design/core/pagination/types";
  import { cn } from "@fex-design/utils";
  import { Pagination } from "@fex-design/svelte/ui/pagination";
  import type { TablePaginationOptions } from "./table-types";

  let {
    table,
    options,
    className,
    style,
  }: {
    table: any;
    options: true | TablePaginationOptions;
    className?: string | undefined;
    style?: string | undefined;
  } = $props();

  const config = $derived(options === true ? {} : options);

  const paginationState = $derived.by(() => {
    void table?.store?.get?.();
    const atom = table?.atoms?.pagination?.get?.();
    const state = atom ?? table?.getState?.()?.pagination;
    return (state ?? { pageIndex: 0, pageSize: 10 }) as {
      pageIndex?: number;
      pageSize?: number;
    };
  });
  const rowCount = $derived.by(() => {
    void table?.store?.get?.();
    return (table?.getFilteredRowModel?.().rows ?? table?.getRowModel?.()?.rows ?? [])
      .length;
  });
  const resolvedTotal = $derived(config.total ?? rowCount);
  const currentPage = $derived((paginationState.pageIndex ?? 0) + 1);
  const pageSize = $derived(paginationState.pageSize ?? 10);

  const display = $derived.by(() => {
    const {
      total: _total,
      onChange: _onChange,
      showTotal: _showTotal,
      classNames: _classNames,
      totalContent: _totalContent,
      ...rest
    } = config as TablePaginationOptions;
    return rest as Record<string, unknown>;
  });
  const hasCustomTotal = $derived(
    typeof config.showTotal !== "boolean" && config.showTotal !== undefined,
  );
  const showTotalFlag = $derived(
    hasCustomTotal ? true : Boolean(config.showTotal),
  );
  const mergedClassNames = $derived({
    total: "me-auto",
    jumper: "ms-auto",
    ...(config.classNames ?? {}),
  });

  function handleChange(value: { page: number; pageSize: number }, details: PaginationChangeDetails) {
    table?.setPagination?.({
      pageIndex: value.page - 1,
      pageSize: value.pageSize,
    });
    config.onChange?.(value, details);
  }
</script>

{#snippet customTotal(snapshot: PaginationSnapshot)}
  {#if typeof config.showTotal !== "boolean" && config.showTotal !== undefined}
    {@render config.showTotal(snapshot.total)}
  {/if}
{/snippet}

<Pagination
  {...(display as any)}
  class={cn("w-full", className)}
  style={style}
  classNames={mergedClassNames}
  total={resolvedTotal}
  page={currentPage}
  {pageSize}
  showTotal={showTotalFlag}
  totalContent={hasCustomTotal ? customTotal : config.totalContent}
  onchange={handleChange}
/>
