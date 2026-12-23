<script lang="ts">
  import { FlexRender } from '@fex-design/svelte/primitive/table'
  import { tableClassName, tableContainerClassName } from '@fex-design/components-styles/table'
  import { cn } from '@fex-design/utils'
  import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from '@fex-design/svelte/primitive/table'
  import TableColGroup from './_table-col-group.svelte'
  import type { ColumnBlock } from './_table-group-dnd'
  import { portal } from './_table-portal'
  import { mergeStyles } from './_table-render-helpers'

  let {
    table,
    block,
    style,
  }: { table: any; block: ColumnBlock; style?: string | undefined } = $props()

  const overlayClassName = cn(
    tableContainerClassName,
    'w-auto border-0 overflow-hidden shadow-xl ring-1 ring-border/70',
  )

  const model = $derived.by(() => {
    void table?.store?.get?.()
    const headers = block.columnIds
      .map((id) => table.getFlatHeaders().find((item: any) => item.column.id === id))
      .filter(Boolean)
    const rows = table.getRowModel().rows as any[]
    const columns = block.columnIds.map((id) => table.getColumn?.(id)).filter(Boolean)
    return { headers, rows, columns }
  })
</script>

<!-- 分组整组拖拽跟随鼠标的预览：分组表头 + 组内每个叶列的表头，以及每行属于该块的单元格。 -->
<div
  use:portal
  data-slot="table-group-drag-overlay"
  class={overlayClassName}
  style={mergeStyles(style, 'height:auto')}
>
  <table class={tableClassName}>
    <TableColGroup columns={model.columns} />
    <TableHeader>
      <TableRow>
        {#if block.columnIds.length > 1}
          <TableHead colspan={block.columnIds.length}>{block.label}</TableHead>
        {/if}
      </TableRow>
      <TableRow>
        {#each model.headers as header (header.column.id)}
          <TableHead>
            <FlexRender {header} />
          </TableHead>
        {/each}
      </TableRow>
    </TableHeader>
    <TableBody>
      {#each model.rows as row (row.id)}
        {@const cells = row.getAllCellsByColumnId() as Record<string, any>}
        <TableRow>
          {#each block.columnIds as id (id)}
            {#if cells[id]}
              <TableCell>
                <FlexRender cell={cells[id]} />
              </TableCell>
            {/if}
          {/each}
        </TableRow>
      {/each}
    </TableBody>
  </table>
</div>
