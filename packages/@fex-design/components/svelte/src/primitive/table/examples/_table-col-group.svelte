<script lang="ts">
  import type { VirtualColumnWindow } from "@fex-design/core/table/use-table-options"

  let {
    columns,
    columnWindow,
  }: { columns: readonly any[]; columnWindow?: VirtualColumnWindow } = $props()

  const visible = $derived(
    columnWindow?.virtualized
      ? columns.slice(columnWindow.start, columnWindow.end)
      : columns,
  )
</script>

<colgroup>
  {#if columnWindow?.virtualized && columnWindow.leadingWidth > 0}
    <col aria-hidden="true" style={`width:${columnWindow.leadingWidth}px`} />
  {/if}
  {#each visible as column (column.id)}
    {@const size = column.getSize?.() ?? column.columnDef?.size}
    <col style={size ? `width:${size}px` : undefined} />
  {/each}
  {#if columnWindow?.virtualized && columnWindow.trailingWidth > 0}
    <col aria-hidden="true" style={`width:${columnWindow.trailingWidth}px`} />
  {/if}
</colgroup>
