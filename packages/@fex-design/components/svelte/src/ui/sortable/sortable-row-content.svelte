<script lang="ts">
  import { getContext } from 'svelte'
  import { sortableUiContextKey, type SortableUiContextValue } from './sortable-context'

  let { id, index }: { id: string; index: number } = $props()
  const context = getContext<SortableUiContextValue>(sortableUiContextKey)
</script>

{#if context.renderItem}
  {@render context.renderItem({ id, index })}
{:else}
  {id}
{/if}
