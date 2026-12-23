<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HeaderCellExtra } from './_table-render-helpers'
  import {
    ContextMenuContent,
    ContextMenuRoot,
    ContextMenuTrigger,
  } from '@fex-design/svelte/primitive/context-menu'
  import { PopoverPortal } from '@fex-design/svelte/primitive/popover'
  import { TableColumnMenuContent } from '@fex-design/svelte/primitive/table'

  let {
    column,
    table,
    items,
    strategies,
    onOpen,
    children: content,
  }: {
    column: any
    table: any
    items?: readonly any[] | undefined
    strategies?: Record<string, any> | undefined
    onOpen?: (() => void) | undefined
    children: Snippet<[HeaderCellExtra]>
  } = $props()

  function handleOpenAutoFocus(event: any) {
    if (event.reason === 'trigger-context-menu' && event.originalEvent instanceof MouseEvent) {
      event.originalEvent.preventDefault()
    }
  }
</script>

<!-- 整个表头单元格就是右键触发区：触发器的 props / action 交给 `headCell` 注入到内层 `<th>`。 -->
<ContextMenuRoot
  popoverProps={{ onOpenAutoFocus: handleOpenAutoFocus }}
  onOpenChange={(open) => {
    if (open) onOpen?.()
  }}
>
  <ContextMenuTrigger payload={{ column, table }}>
    {#snippet children(trigger)}
      {@render content({
        attrs: trigger.props as Record<string, any>,
        elementAction: trigger.action,
      })}
    {/snippet}
  </ContextMenuTrigger>
  <PopoverPortal>
    <ContextMenuContent>
      <TableColumnMenuContent {column} {table} {items} {strategies} />
    </ContextMenuContent>
  </PopoverPortal>
</ContextMenuRoot>
