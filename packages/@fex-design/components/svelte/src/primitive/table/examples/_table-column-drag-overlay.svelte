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
  import { portal } from './_table-portal'
  import { mergeStyles } from './_table-render-helpers'

  let {
    table,
    columnId,
    style,
  }: { table: any; columnId: string; style?: string | undefined } = $props()

  // 用容器 class 而不是 TableRoot：浮层不需要滚动，描边交给 ring，避免边框让列起点错位。
  const overlayClassName = cn(
    tableContainerClassName,
    'w-auto border-0 overflow-hidden shadow-xl ring-1 ring-border/70',
  )

  const model = $derived.by(() => {
    void table?.store?.get?.()
    const header = table.getFlatHeaders().find((item: any) => item.column.id === columnId)
    const rows = table.getRowModel().rows as any[]
    const column = table.getColumn?.(columnId)
    return { header, rows, column }
  })
</script>

<!-- 列拖拽跟随鼠标的预览：真实表头 + 该列每一行的单元格。 -->
<div
  use:portal
  data-slot="table-column-drag-overlay"
  class={overlayClassName}
  style={mergeStyles(style, 'height:auto')}
>
  <table class={tableClassName}>
    <TableColGroup columns={model.column ? [model.column] : []} />
    <TableHeader>
      <TableRow>
        {#if model.header}
          <TableHead>
            <FlexRender header={model.header} />
          </TableHead>
        {/if}
      </TableRow>
    </TableHeader>
    <TableBody>
      {#each model.rows as row (row.id)}
        {@const cell = row.getAllCellsByColumnId()[columnId]}
        {#if cell}
          <TableRow>
            <TableCell>
              <FlexRender {cell} />
            </TableCell>
          </TableRow>
        {/if}
      {/each}
    </TableBody>
  </table>
</div>
