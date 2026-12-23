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

  let {
    table,
    columnId,
    style,
  }: { table: any; columnId: string; style?: string | undefined } = $props();

  /** 浮层只复刻可见表结构：描边交给 ring，避免边框从内容盒里扣掉 1px×2。 */
  const overlayClassName = cn(
    tableContainerClassName,
    "w-auto border-0 overflow-hidden shadow-xl ring-1 ring-border/70",
  );

  const header = $derived(
    table.getFlatHeaders().find((item: any) => item.column.id === columnId),
  );
  const rows = $derived(table.getRowModel().rows as any[]);
  const column = $derived(table.getColumn?.(columnId));
</script>

<div
  data-slot="table-column-drag-overlay"
  class={overlayClassName}
  style={`${style ?? ""};height:auto`}
  use:portal
>
  <table class={tableClassName}>
    <TableColGroup columns={column ? [column] : []} />
    <thead class={tableHeaderClassName}>
      <tr class={tableRowClassName}>
        {#if header}
          <th class={tableHeadClassName}>
            <FlexRender {header} />
          </th>
        {/if}
      </tr>
    </thead>
    <tbody class={tableBodyClassName}>
      {#each rows as row (row.id)}
        {@const cell = (row.getAllCellsByColumnId() as Record<string, any>)[columnId]}
        {#if cell}
          <tr class={tableRowClassName}>
            <td class={tableCellClassName}>
              <FlexRender {cell} />
            </td>
          </tr>
        {/if}
      {/each}
    </tbody>
  </table>
</div>
