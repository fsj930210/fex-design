<script lang="ts">
  import { SortableHandle as PrimitiveSortableHandle } from '@fex-design/svelte/primitive/sortable'
  import GripVerticalIcon from '@fex-design/svelte/icons/grip-vertical.svelte'
  import { cn } from '@fex-design/utils'
  import { getContext, type Snippet } from 'svelte'
  import { sortableUiContextKey, type SortableUiContextValue } from './sortable-context'

  let {
    class: className,
    style,
    children,
    ...rest
  }: {
    class?: string
    style?: string
    children?: Snippet
    [key: string]: unknown
  } = $props()

  const context = getContext<SortableUiContextValue>(sortableUiContextKey)
</script>

<PrimitiveSortableHandle
  {...rest}
  class={cn(context.classNames?.handle, className)}
  style={[context.styles?.handle, style].filter(Boolean).join(';') || undefined}
>
  {#if children}
    {@render children()}
  {:else}
    <GripVerticalIcon class="size-4" />
  {/if}
</PrimitiveSortableHandle>
