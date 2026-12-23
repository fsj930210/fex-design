<script lang="ts">
  import { FlexRender } from "@fex-design/svelte/ui/table";
  import {
    tableBodyClassName,
    tableCellClassName,
    tableClassName,
    tableContainerClassName,
    tableRowClassName,
  } from "@fex-design/components-styles/table";
  import { cn } from "@fex-design/utils";
  import { getTableOrderedLeafColumns } from "@fex-design/svelte/ui/table";
  import { snapOverlayToRow } from "./_table-row-dnd";
  import TableColGroup from "./_table-col-group.svelte";
  import { portal } from "./_portal";

  let {
    table,
    rowId,
    style,
    snap = false,
  }: { table: any; rowId: string; style?: string | undefined; snap?: boolean } = $props();

  let overlayEl: HTMLDivElement | undefined = $state();
  $effect(() => {
    void style;
    void rowId;
    void snap;
    if (snap && overlayEl) snapOverlayToRow(overlayEl, rowId);
  });

  const overlayClassName = cn(
    tableContainerClassName,
    "w-auto border-0 overflow-hidden shadow-xl ring-1 ring-border/70",
  );

  const row = $derived(
    (table.getRowModel().rows as any[]).find((item) => item.id === rowId),
  );
  const orderedColumns = $derived(getTableOrderedLeafColumns(table) as any[]);
  const orderedCells = $derived.by(() => {
    if (!row) return [];
    const cells = row.getAllCellsByColumnId() as Record<string, any>;
    return orderedColumns.map((column) => cells[column.id]).filter(Boolean);
  });
</script>

{#if row}
  <div
    bind:this={overlayEl}
    data-slot="table-row-drag-overlay"
    class={overlayClassName}
    {style}
    use:portal
  >
    <table class={tableClassName}>
      <TableColGroup columns={orderedColumns} />
      <tbody class={tableBodyClassName}>
        <tr class={tableRowClassName}>
          {#each orderedCells as cell (cell.id)}
            <td
              class={tableCellClassName}
              style={cell.column.id === "name" && row.depth > 0
                ? `padding-left:${16 + row.depth * 20}px`
                : undefined}
            >
              <FlexRender {cell} />
            </td>
          {/each}
        </tr>
      </tbody>
    </table>
  </div>
{/if}
