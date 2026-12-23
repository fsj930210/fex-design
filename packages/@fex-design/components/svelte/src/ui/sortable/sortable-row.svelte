<script lang="ts">
  import { SortableItem as PrimitiveSortableItem } from '@fex-design/svelte/primitive/sortable'
  import { getContext } from 'svelte'
  import SortableRowContent from './sortable-row-content.svelte'
  import { sortableUiContextKey, type SortableUiContextValue } from './sortable-context'

  let { id, index, containerId }: { id: string; index: number; containerId?: string } = $props()
  const context = getContext<SortableUiContextValue>(sortableUiContextKey)
</script>

<PrimitiveSortableItem
  {id}
  {containerId}
  class={context.classNames?.item}
  style={context.styles?.item}
>
  <SortableRowContent {id} {index} />
</PrimitiveSortableItem>
