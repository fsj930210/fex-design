<script lang="ts">
  import { FlexRender } from '@fex-design/svelte/primitive/table'
  import {
    tablePinnedBottomRowEdgeClassName,
    tablePinnedRowClassName,
    tablePinnedTopRowEdgeClassName,
  } from '@fex-design/components-styles/table'
  import { cn } from '@fex-design/utils'
  import {
    TableCell,
    TableRow,
    getTableColumnAlignClassName,
    getTableColumnEllipsis,
    getTableColumnEllipsisTitle,
    getTableColumnPinStyles,
    getTableVisibleCells,
  } from '@fex-design/svelte/primitive/table'
  import { cellTitle, mergeStyles } from './_table-render-helpers'

  interface Props {
    table: any
    row: any
    index: number
    rows: readonly any[]
    pin?: { offsets: number[]; position: 'top' | 'bottom' } | undefined
    getRowProps?: ((row: any) => Record<string, any> | undefined) | undefined
    getCellProps?: ((cell: any) => Record<string, any> | undefined) | undefined
    cellClassName: (column: any) => string | undefined
  }

  let { table, row, index, rows, pin, getRowProps, getCellProps, cellClassName }: Props = $props()

  const rowExtra = $derived(getRowProps?.(row))
  const cells = $derived.by(() => {
    void table?.store?.get?.()
    return getTableVisibleCells(table, row)
  })
  const last = $derived(index === rows.length - 1)

  const rowClass = $derived(
    cn(
      pin
        ? cn(
            tablePinnedRowClassName,
            pin.position === 'top'
              ? cn(last && tablePinnedTopRowEdgeClassName)
              : cn(index === 0 && tablePinnedBottomRowEdgeClassName),
          )
        : undefined,
      rowExtra?.class as string | undefined,
    ),
  )
  const rowStyle = $derived.by(() => {
    const pinStyle = !pin
      ? undefined
      : pin.position === 'top'
        ? `top:calc(var(--table-header-height, 0px) + ${pin.offsets[index] ?? 0}px)`
        : `bottom:${pin.offsets[rows.length - 1 - index] ?? 0}px`
    return mergeStyles(pinStyle, rowExtra?.style as string | undefined)
  })
</script>

<TableRow
  {...(rowExtra as any)}
  data-state={row.getIsSelected?.() ? 'selected' : undefined}
  data-pinned={row.getIsPinned?.() || undefined}
  class={rowClass}
  style={rowStyle}
>
  {#each cells as cell (cell.id)}
    {@const cellExtra = getCellProps?.(cell)}
    {@const ellipsis = getTableColumnEllipsis(cell.column)}
    <TableCell
      {...(cellExtra as any)}
      {ellipsis}
      title={ellipsis && getTableColumnEllipsisTitle(cell.column) ? cellTitle(cell) : undefined}
      style={mergeStyles(getTableColumnPinStyles(cell.column), cellExtra?.style as string | undefined)}
      class={cn(
        cellClassName(cell.column),
        getTableColumnAlignClassName(cell.column),
        cellExtra?.class as string | undefined,
      )}
    >
      <FlexRender {cell} />
    </TableCell>
  {/each}
</TableRow>
