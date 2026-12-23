<script lang="ts">
  import { FlexRender } from '@fex-design/svelte/primitive/table'
  import { cn } from '@fex-design/utils'
  import {
    TableColumnResizeHandle,
    TableHead,
    TableHeader,
    TableRow,
    getTableColumnAlignClassName,
    getTableColumnEllipsis,
    getTableColumnEllipsisTitle,
    getTableHeaderPinStyles,
  } from '@fex-design/svelte/primitive/table'
  import type { Snippet } from 'svelte'
  import { headerTitle, mergeStyles, type HeaderCellExtra } from './_table-render-helpers'

  interface Props {
    table: any
    headerGroups: readonly { id: string; headers: any[] }[]
    headerClassName: (header: any) => string | undefined
    getHeaderProps?: ((header: any) => Record<string, any> | undefined) | undefined
    wrapHeader?:
      | Snippet<[any, Snippet<[any, number, HeaderCellExtra | undefined]>, number]>
      | undefined
  }

  let { table, headerGroups, headerClassName, getHeaderProps, wrapHeader }: Props = $props()
</script>

{#snippet headCell(header: any, _index: number, extra: HeaderCellExtra | undefined)}
  {@const headerExtra = getHeaderProps?.(header)}
  {@const ellipsis = getTableColumnEllipsis(header.column)}
  <TableHead
    {...(headerExtra as any)}
    {...(extra?.attrs as any)}
    elementAction={extra?.elementAction ?? headerExtra?.elementAction}
    colspan={header.colSpan}
    {ellipsis}
    title={ellipsis && getTableColumnEllipsisTitle(header.column) ? headerTitle(header) : undefined}
    style={mergeStyles(getTableHeaderPinStyles(header), headerExtra?.style)}
    class={cn(
      headerClassName(header),
      getTableColumnAlignClassName(header.column),
      headerExtra?.class as string | undefined,
    )}
  >
    {#if !header.isPlaceholder}
      <FlexRender {header} />
      <TableColumnResizeHandle {header} />
    {/if}
  </TableHead>
{/snippet}

<TableHeader>
  {#each headerGroups as group (group.id)}
    <TableRow>
      {#each group.headers as header, index (`${header.id}-${index}`)}
        {#if wrapHeader}
          {@render wrapHeader(header, headCell, index)}
        {:else}
          {@render headCell(header, index, undefined)}
        {/if}
      {/each}
    </TableRow>
  {/each}
</TableHeader>
