<script lang="ts">
  import { FlexRender } from '@fex-design/svelte/primitive/table'
  import { tableClassName, tableContainerClassName } from '@fex-design/components-styles/table'
  import { cn } from '@fex-design/utils'
  import {
    TableBody,
    TableCell,
    TableRow,
    getTableOrderedLeafColumns,
  } from '@fex-design/svelte/primitive/table'
  import { snapOverlayToRow } from './_table-row-dnd'
  import TableColGroup from './_table-col-group.svelte'
  import { portal } from './_table-portal'

  let {
    table,
    rowId,
    style,
    snap = false,
  }: { table: any; rowId: string; style?: string | undefined; snap?: boolean } = $props()

  let overlayEl: HTMLDivElement | undefined = $state()
  $effect(() => {
    void style
    void rowId
    void snap
    if (snap && overlayEl) snapOverlayToRow(overlayEl, rowId)
  })

  const overlayClassName = cn(
    tableContainerClassName,
    'w-auto border-0 overflow-hidden shadow-xl ring-1 ring-border/70',
  )

  const model = $derived.by(() => {
    void table?.store?.get?.()
    const row = (table.getRowModel().rows as any[]).find((item) => item.id === rowId)
    if (!row) return null
    const cells = row.getAllCellsByColumnId() as Record<string, any>
    const orderedColumns = getTableOrderedLeafColumns(table)
    const orderedCells = orderedColumns.map((column: any) => cells[column.id]).filter(Boolean)
    return { row, orderedColumns, orderedCells }
  })
</script>

<!-- 行拖拽跟随鼠标的预览：整行所有可见列的单元格，层级缩进按 row.depth 复刻。 -->
{#if model}
  <div
    use:portal
    bind:this={overlayEl}
    data-slot="table-row-drag-overlay"
    class={overlayClassName}
    {style}
  >
    <table class={tableClassName}>
      <TableColGroup columns={model.orderedColumns} />
      <TableBody>
        <TableRow>
          {#each model.orderedCells as cell (cell.id)}
            <TableCell
              style={cell.column.id === 'name' && model.row.depth > 0
                ? `padding-left:${16 + model.row.depth * 20}px`
                : undefined}
            >
              <FlexRender {cell} />
            </TableCell>
          {/each}
        </TableRow>
      </TableBody>
    </table>
  </div>
{/if}
