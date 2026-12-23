<script lang="ts">
  import type { TableDensity } from "@fex-design/core/table/density";
  import { getTableDensityVariables } from "@fex-design/core/table/density";
  import {
    tableBorderedClassName,
    tableClassName,
    tableContainerClassName,
    tableLoadingClassName,
    tableStripedClassName,
  } from "@fex-design/components-styles/table";
  import { cn } from "@fex-design/utils";
  import { setContext } from "svelte";
  import {
    ScrollbarBar,
    ScrollbarCorner,
    ScrollbarRoot,
    ScrollbarThumb,
    ScrollbarTrack,
    ScrollbarViewport,
  } from "../scrollbar";
  import { Spinner, SpinnerText } from "../spinner";
  import {
    tableScrollKey,
    type TableScrollContextValue,
    type TableScrollToOptions,
  } from "./helpers/table-scroll-context";
  import {
    useTableHeaderOffset,
    tableHeaderHeightProperty,
  } from "./helpers/use-table-header-offset";
  import type { TableRootProps } from "./table-root.types";

  let {
    class: className,
    containerClassName,
    containerStyle,
    style,
    loading = false,
    scroll,
    sticky = false,
    density,
    hoverable = true,
    onScroll,
    border = false,
    striped = false,
    children,
    ...rest
  }: TableRootProps = $props();

  const loadingProps = $derived(
    typeof loading === "object" ? loading : undefined,
  );
  const isLoading = $derived(
    typeof loading === "object" ? loading.spinning !== false : loading,
  );
  const stickyOptions = $derived(
    typeof sticky === "object" ? sticky : undefined,
  );
  const isSticky = $derived(Boolean(sticky));

  let containerElement = $state<HTMLDivElement | null>(null);
  let viewport = $state<HTMLDivElement | undefined>(undefined);

  // 组件实例方法（bind:this 拿到）：命令式滚动委托给内部视口，不暴露裸 DOM。
  export function scrollTo(options: TableScrollToOptions) {
    viewport?.scrollTo(options);
  }
  const scrollContext: TableScrollContextValue = {
    get element() {
      return viewport ?? null;
    },
    scrollTo,
  };
  setContext(tableScrollKey, scrollContext);

  $effect(() => {
    const root = containerElement;
    if (!root) return;
    return useTableHeaderOffset(root);
  });

  const toCssSize = (value: number | string | undefined): string | undefined =>
    typeof value === "number" ? `${value}px` : value;
  const minWidth = $derived(scroll?.x === true ? undefined : toCssSize(scroll?.x));
  const maxHeight = $derived(toCssSize(scroll?.y));

  const variables = $derived.by(() => {
    const entries: [string, string][] = [];
    for (const [name, value] of getTableDensityVariables(density, {
      rowHeight: "--table-row-height",
      cellPaddingX: "--table-cell-padding-x",
      cellPaddingY: "--table-cell-padding-y",
    })) {
      entries.push([name, value]);
    }
    if (isSticky) {
      entries.push([
        "--table-sticky-offset",
        toCssSize(stickyOptions?.offsetHeader) ?? "0px",
      ]);
      entries.push([
        "--table-sticky-scroll-offset",
        toCssSize(stickyOptions?.offsetScroll) ?? "0px",
      ]);
    }
    // 行 hover 走变量而不是删 class：删掉后状态底色优先级关系会变。
    if (!hoverable) entries.push(["--table-row-hover-background", "transparent"]);
    return entries.map(([name, value]) => `${name}:${value}`).join(";");
  });

  const containerClasses = $derived(
    cn(
      tableContainerClassName,
      border && tableBorderedClassName,
      striped && tableStripedClassName,
      isSticky ? "overflow-visible" : "overflow-hidden",
      containerClassName,
    ),
  );
  const containerMergedStyle = $derived(
    [variables, containerStyle].filter(Boolean).join(";") || undefined,
  );
  const tableMergedStyle = $derived(
    [minWidth === undefined ? undefined : `min-width:${minWidth}`, style]
      .filter(Boolean)
      .join(";") || undefined,
  );
</script>

{#snippet content()}
  <table
    data-slot="table"
    class={cn(tableClassName, className)}
    aria-busy={isLoading || undefined}
    style={tableMergedStyle}
    {...rest}
  >
    <!-- TableRoot 的全部内容（colgroup/thead/tbody/tfoot）都来自 children 片段；
         不渲染 children 表格就是空壳。 -->
    {@render children?.()}
  </table>
{/snippet}

{#snippet loadingOverlay()}
  {#if isLoading}
    <div
      data-slot="table-loading"
      aria-live="polite"
      class={cn(tableLoadingClassName, loadingProps?.class)}
      style={[
        `top:var(${tableHeaderHeightProperty}, 0px)`,
        loadingProps?.style,
      ]
        .filter(Boolean)
        .join(";")}
    >
      {#if loadingProps?.content !== undefined}
        {#if typeof loadingProps.content === "string"}
          {loadingProps.content}
        {:else}
          {@render loadingProps.content()}
        {/if}
      {:else}
        <Spinner size="sm" />
        <SpinnerText>
          {#if loadingProps?.label !== undefined}
            {#if typeof loadingProps.label === "string"}
              {loadingProps.label}
            {:else}
              {@render loadingProps.label()}
            {/if}
          {:else}Loading…{/if}
        </SpinnerText>
      {/if}
    </div>
  {/if}
{/snippet}

{#if isSticky}
  <!-- 页面级吸顶：不自建滚动容器，否则 overflow-y 会被算成 auto，表头只相对它吸顶。 -->
  <div
    bind:this={containerElement}
    data-slot="table-container"
    aria-busy={isLoading || undefined}
    class={containerClasses}
    style={containerMergedStyle}
  >
    {@render content()}
    {@render loadingOverlay()}
  </div>
{:else}
  <div
    bind:this={containerElement}
    data-slot="table-container"
    aria-busy={isLoading || undefined}
    class={containerClasses}
    style={containerMergedStyle}
  >
    <ScrollbarRoot class="w-full" autoHide="never">
      <ScrollbarViewport
        bind:element={viewport}
        overflow={{ x: "auto", y: "auto" }}
        class={cn(
          "h-auto w-full",
          // 首屏 loading 没有行可盖，给滚动区一个最小高度，避免覆盖层塌成表头高。
          isLoading && "min-h-24",
        )}
        style={maxHeight === undefined ? undefined : `max-height:${maxHeight}`}
        onscroll={(event) => {
          const element = event.currentTarget;
          if (!onScroll) return;
          onScroll({
            top: element.scrollTop,
            left: element.scrollLeft,
            max: Math.max(0, element.scrollHeight - element.clientHeight),
          });
        }}
      >
        {@render content()}
      </ScrollbarViewport>
      <!-- 吸顶表头/固定列在 z-30/z-20，滚动条抬到 z-40 才不会被压住。 -->
      <ScrollbarBar axis="x" class="z-40">
        <ScrollbarTrack axis="x">
          <ScrollbarThumb axis="x" />
        </ScrollbarTrack>
      </ScrollbarBar>
      <ScrollbarBar
        axis="y"
        class="z-40"
        style={`top:var(${tableHeaderHeightProperty}, 0px)`}
      >
        <ScrollbarTrack axis="y">
          <ScrollbarThumb axis="y" />
        </ScrollbarTrack>
      </ScrollbarBar>
      <ScrollbarCorner class="z-40" />
      {@render loadingOverlay()}
    </ScrollbarRoot>
  </div>
{/if}
