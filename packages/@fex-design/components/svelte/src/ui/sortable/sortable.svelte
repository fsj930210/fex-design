<script lang="ts">
  import type { SortableItems } from '@fex-design/core/sortable/types'
  import {
    SortableOverlay as PrimitiveSortableOverlay,
    SortableRegion as PrimitiveSortableRegion,
    SortableRoot as PrimitiveSortableRoot,
  } from '@fex-design/svelte/primitive/sortable'
  import { cn } from '@fex-design/utils'
  import { setContext } from 'svelte'
  import { sortableUiContextKey } from './sortable-context'
  import {
    findSortableIndex,
    resolveSortableRegions,
    sortableRegionRows,
  } from './sortable-helpers'
  import SortableRow from './sortable-row.svelte'
  import SortableRowContent from './sortable-row-content.svelte'
  import type {
    SortableClassNames,
    SortableRegionConfig,
    SortableRenderItem,
    SortableRenderRows,
    SortableStyles,
  } from './types'

  let {
    items,
    renderItem,
    renderRows,
    overlay = true,
    regions,
    classNames,
    styles,
    class: className,
    style,
    ...rest
  }: {
    items: SortableItems
    renderItem?: SortableRenderItem
    renderRows?: SortableRenderRows
    overlay?: boolean
    regions?: SortableRegionConfig[]
    classNames?: SortableClassNames
    styles?: SortableStyles
    class?: string
    style?: string
    [key: string]: unknown
  } = $props()

  setContext(sortableUiContextKey, {
    get renderItem() {
      return renderItem
    },
    get classNames() {
      return classNames
    },
    get styles() {
      return styles
    },
  })
</script>

<PrimitiveSortableRoot
  {items}
  {...rest}
  class={cn(classNames?.root, className)}
  style={[style, styles?.root].filter(Boolean).join(';') || undefined}
>
  {#snippet children({ items: currentItems })}
    {#if renderRows}{@render renderRows({ items: currentItems })}{:else if Array.isArray(currentItems)}
      {#each currentItems as id, index (id)}
        <SortableRow {id} {index} />
      {/each}
    {:else}
      {#each resolveSortableRegions(regions, currentItems) as region (region.containerId)}
        <PrimitiveSortableRegion
          containerId={region.containerId}
          class={classNames?.region}
          style={styles?.region}
        >
          {#if region.label}
            <span class={classNames?.regionLabel} style={styles?.regionLabel}>{region.label}</span>
          {/if}
          {#each sortableRegionRows(currentItems, region.containerId) as id, index (id)}
            <SortableRow {id} {index} containerId={region.containerId} />
          {/each}
        </PrimitiveSortableRegion>
      {/each}
    {/if}
    {#if overlay}
      <PrimitiveSortableOverlay
        class={classNames?.overlay ?? classNames?.item}
        style={styles?.overlay ?? styles?.item}
      >
        {#snippet children({ activeId })}
          <SortableRowContent id={activeId} index={findSortableIndex(currentItems, activeId)} />
        {/snippet}
      </PrimitiveSortableOverlay>
    {/if}
  {/snippet}
</PrimitiveSortableRoot>
