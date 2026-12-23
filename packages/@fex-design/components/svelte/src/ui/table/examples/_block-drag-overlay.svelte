<script lang="ts">
  import { FlexRender } from "@fex-design/svelte/ui/table";
  import {
    tableBodyClassName,
    tableCellClassName,
    tableClassName,
    tableContainerClassName,
    tableHeadClassName,
    tableHeaderClassName,
    tableRowClassName,
  } from "@fex-design/components-styles/table";
  import { cn } from "@fex-design/utils";
  import TableColGroup from "./_table-col-group.svelte";
  import { portal } from "./_portal";
  import type { ColumnBlock } from "./_table-group-dnd";

  let {
    table,
    block,
    style,
  }: { table: any; block: ColumnBlock; style?: string | undefined } = $props();

  const overlayClassName = cn(
    tableContainerClassName,
    "w-auto border-0 overflow-hidden shadow-xl ring-1 ring-border/70",
  );

  const headers = $derived(
    block.columnIds
      .map((id) => table.getFlatHeaders().find((item: any) => item.column.id === id))
      .filter(Boolean) as any[],
  );
  const rows = $derived(table.getRowModel().rows as any[]);
  const columns = $derived(
    block.columnIds.map((id) => table.getColumn?.(id)).filter(Boolean),
  );
</script>

<div
  data-slot="table-group-drag-overlay"
  class={overlayClassName}
  style={`${style ?? ""};height:auto`}
  use:portal
>
  <table class={tableClassName}>
    <TableColGroup {columns} />
    <thead class={tableHeaderClassName}>
      {#if block.columnIds.length > 1}
        <tr class={tableRowClassName}>
          <th class={tableHeadClassName} colSpan={block.columnIds.length}>{block.label}</th>
        </tr>
      {/if}
      <tr class={tableRowClassName}>
        {#each headers as header (header.column.id)}
          <th class={tableHeadClassName}>
            <FlexRender {header} />
          </th>
        {/each}
      </tr>
    </thead>
    <tbody class={tableBodyClassName}>
      {#each rows as row (row.id)}
        {@const cells = row.getAllCellsByColumnId() as Record<string, any>}
        <tr class={tableRowClassName}>
          {#each block.columnIds as id (id)}
            {#if cells[id]}
              <td class={tableCellClassName}>
                <FlexRender cell={cells[id]} />
              </td>
            {/if}
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>
