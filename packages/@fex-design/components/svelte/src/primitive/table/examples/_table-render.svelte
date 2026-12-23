<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { TableDensity } from '@fex-design/core/table/density'
  import { tableEmptyClassName } from '@fex-design/components-styles/table'
  import {
    TableBody,
    TableCell,
    TableFooter,
    TableRoot,
    TableRow,
    type TableRootProps,
    type TableScrollOptions,
  } from '@fex-design/svelte/primitive/table'
  import TableColGroup from './_table-col-group.svelte'
  import TableRenderHeader from './_table-render-header.svelte'
  import TableRenderRow from './_table-render-row.svelte'
  import { useTableRenderGeometry } from './_table-render-geometry'
  import {
    usePinnedRowOffsets,
    type HeaderCellExtra,
  } from './_table-render-helpers'

  interface Props {
    table: any
    scroll?: TableScrollOptions | undefined
    loading?: TableRootProps['loading']
    empty?: string | Snippet | undefined
    className?: string | undefined
    border?: boolean | undefined
    striped?: boolean | undefined
    density?: TableDensity | undefined
    sticky?: TableRootProps['sticky']
    hoverable?: boolean | undefined
    onScroll?: TableRootProps['onScroll']
    footer?: Snippet | undefined
    footerSticky?: boolean | undefined
    getHeaderProps?: ((header: any) => Record<string, any> | undefined) | undefined
    getCellProps?: ((cell: any) => Record<string, any> | undefined) | undefined
    getRowProps?: ((row: any) => Record<string, any> | undefined) | undefined
    wrapHeader?:
      | Snippet<[any, Snippet<[any, number, HeaderCellExtra | undefined]>, number]>
      | undefined
  }

  let {
    table,
    scroll,
    loading,
    empty,
    className,
    border,
    striped,
    density,
    sticky,
    hoverable,
    onScroll,
    footer,
    footerSticky,
    getHeaderProps,
    getCellProps,
    getRowProps,
    wrapHeader,
  }: Props = $props()

  // 组件实例方法（bind:this 拿到）：转发内部 TableRoot 的命令式滚动给示例。
  let root: { scrollTo: (options: { top?: number; left?: number; behavior?: ScrollBehavior }) => void } | undefined = $state()
  export function scrollTo(options: { top?: number; left?: number; behavior?: ScrollBehavior }) {
    root?.scrollTo(options)
  }

  const geometry = $derived.by(() => useTableRenderGeometry(table))
  const leafColumns = $derived(geometry.leafColumns)
  const headerGroups = $derived(geometry.headerGroups)

  const topRows = $derived.by(() => {
    void table?.store?.get?.()
    return ((table as any).getTopRows?.() ?? []) as any[]
  })
  const centerRows = $derived.by(() => {
    return ((table as any).getCenterRows?.() ?? []) as any[]
  })
  const bottomRows = $derived.by(() => {
    return ((table as any).getBottomRows?.() ?? []) as any[]
  })
  const hasPinnedRows = $derived(topRows.length + bottomRows.length > 0)
  const bodyRows = $derived(hasPinnedRows ? centerRows : table.getRowModel().rows)

  let topBand = $state<HTMLTableSectionElement | null>(null)
  let bottomBand = $state<HTMLTableSectionElement | null>(null)
  let topOffsets = $state<number[]>([])
  let bottomOffsets = $state<number[]>([])

  $effect(() => {
    const band = topBand
    const count = topRows.length
    if (!band || count === 0) {
      topOffsets = []
      return
    }
    return usePinnedRowOffsets(band, (next) => {
      topOffsets = next
    })
  })
  $effect(() => {
    const band = bottomBand
    const count = bottomRows.length
    if (!band || count === 0) {
      bottomOffsets = []
      return
    }
    return usePinnedRowOffsets(band, (next) => {
      bottomOffsets = next
    })
  })
</script>

<TableRoot
  bind:this={root}
  containerClassName={className}
  {scroll}
  {loading}
  {border}
  {striped}
  {density}
  {sticky}
  {hoverable}
  {onScroll}
>
  <TableColGroup columns={leafColumns} />
  <TableRenderHeader
    {table}
    {headerGroups}
    headerClassName={geometry.headerClassName}
    {getHeaderProps}
    {wrapHeader}
  />
  {#if topRows.length > 0}
  <TableBody bind:ref={topBand}>
    {#each topRows as row, index (row.id)}
      <TableRenderRow
        {table}
        {row}
        {index}
        rows={topRows}
        pin={{ offsets: topOffsets, position: 'top' }}
        {getRowProps}
        {getCellProps}
        cellClassName={geometry.cellClassName}
      />
    {/each}
  </TableBody>
  {/if}
  <TableBody>
    {#if bodyRows.length === 0 && empty !== undefined}
      <TableRow>
        <TableCell colspan={leafColumns.length}>
          <div class={tableEmptyClassName}>
            {#if typeof empty === 'string'}
              {empty}
            {:else}
              {@render empty()}
            {/if}
          </div>
        </TableCell>
      </TableRow>
    {:else}
      {#each bodyRows as row, index (row.id)}
        <TableRenderRow
          {table}
          {row}
          {index}
          rows={bodyRows}
          {getRowProps}
          {getCellProps}
          cellClassName={geometry.cellClassName}
        />
      {/each}
    {/if}
  </TableBody>
  {#if bottomRows.length > 0}
  <TableBody bind:ref={bottomBand}>
    {#each bottomRows as row, index (row.id)}
      <TableRenderRow
        {table}
        {row}
        {index}
        rows={bottomRows}
        pin={{ offsets: bottomOffsets, position: 'bottom' }}
        {getRowProps}
        {getCellProps}
        cellClassName={geometry.cellClassName}
      />
    {/each}
  </TableBody>
  {/if}
  {#if footer !== undefined}
    <TableFooter sticky={Boolean(footerSticky)}>
      {@render footer()}
    </TableFooter>
  {/if}
</TableRoot>
