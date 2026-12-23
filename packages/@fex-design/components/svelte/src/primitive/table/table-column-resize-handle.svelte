<script lang="ts" generics="TFeatures extends TableFeatures">
  import type { TableFeatures } from "@tanstack/svelte-table";
  import { autoSizeColumns } from "@fex-design/core/table/column-auto-size";
  import {
    tableColumnResizeHandleClassName,
    tableColumnResizePreviewClassName,
    tableColumnResizePreviewLabelClassName,
  } from "@fex-design/components-styles/table";
  import { cn } from "@fex-design/utils";
  import type { TableColumnResizeHandleProps } from "./table-column-resize-handle.types";

  let {
    header,
    label = "Resize column",
    class: className,
    onResizeStart,
    onResizeEnd,
    onDoubleClickAutoSize,
    autoSizeOptions,
    ...props
  }: TableColumnResizeHandleProps<TFeatures> = $props();

  const column = $derived((header as any)?.column as any);

  const canResize = $derived.by(() => {
    const current = column;
    void current?.table?.store?.get?.();
    return (
      current?.getCanResize?.() === true &&
      Boolean((header as any)?.getResizeHandler)
    );
  });
  const resizeState = $derived.by(() => {
    const table = column?.table;
    void table?.store?.get?.();
    return table?.atoms?.columnResizing?.get?.() as
      | {
          startSize?: number | null;
          deltaOffset?: number | null;
          deltaPercentage?: number | null;
          columnSizingStart?: [string, number][];
        }
      | undefined;
  });
  const resizing = $derived.by(() => {
    void column?.table?.store?.get?.();
    return column?.getIsResizing?.() ?? false;
  });
  const isOnEnd = $derived(column?.table?.options?.columnResizeMode === "onEnd");
  const rtl = $derived(column?.table?.options?.columnResizeDirection === "rtl");
  const preview = $derived.by(() => {
    if (!(resizing && isOnEnd && resizeState)) return null;
    const start =
      resizeState.columnSizingStart?.find(([id]) => id === column.id)?.[1] ??
      resizeState.startSize ??
      column.getSize?.();
    if (typeof start !== "number") return null;
    const raw = start * (1 + (resizeState.deltaPercentage ?? 0));
    const min = column.columnDef?.minSize ?? 20;
    const max = column.columnDef?.maxSize ?? Number.MAX_SAFE_INTEGER;
    return { start, size: Math.round(Math.min(Math.max(raw, min), max)) };
  });

  // 参考线用 fixed 定位贯穿表头与表体：拖动开始时记录表格视口范围和列边界。
  type ResizeGuide = { top: number; height: number; boundaryX: number };
  // svelte-ignore state_referenced_locally
  let guide = $state<ResizeGuide | null>(null);

  function start(
    event: MouseEvent & { currentTarget: EventTarget & HTMLSpanElement },
  ) {
    const element = event.currentTarget;
    const tableRect = element.closest("table")?.getBoundingClientRect();
    const handleRect = element.getBoundingClientRect();
    if (tableRect) {
      guide = {
        top: tableRect.top,
        height: tableRect.height,
        boundaryX: rtl ? handleRect.left : handleRect.right,
      };
    }
    onResizeStart?.(header);
    (header as any)?.getResizeHandler?.()?.(event);
  }

  function handleDoubleClick() {
    if (onDoubleClickAutoSize) {
      onDoubleClickAutoSize(header);
    } else if (column?.table) {
      autoSizeColumns(column.table as any, [column], autoSizeOptions);
    } else {
      column?.resetSize?.();
    }
  }
</script>

{#if canResize && column}
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <span
    {...props}
    role="separator"
    tabindex={0}
    aria-label={label}
    aria-orientation="vertical"
    data-resizing={resizing || undefined}
    class={cn(tableColumnResizeHandleClassName, className)}
    ondblclick={handleDoubleClick}
    onmousedown={start}
    onmouseup={() => onResizeEnd?.(header)}
    ontouchstart={(event) => start(event as unknown as MouseEvent & { currentTarget: EventTarget & HTMLSpanElement })}
    ontouchend={() => onResizeEnd?.(header)}
    onkeydown={(event) => {
      if (event.key === "Escape") onResizeEnd?.(header);
    }}
  >
    {#if preview && guide}
      <span
        data-slot="table-column-resize-preview"
        class={tableColumnResizePreviewClassName}
        style={`left:${
          guide.boundaryX +
          (rtl ? -(preview.size - preview.start) : preview.size - preview.start)
        }px;top:${guide.top}px;height:${guide.height}px`}
        aria-hidden="true"
      >
        <span class={tableColumnResizePreviewLabelClassName}>
          {preview.size}px
        </span>
      </span>
    {/if}
  </span>
{/if}
