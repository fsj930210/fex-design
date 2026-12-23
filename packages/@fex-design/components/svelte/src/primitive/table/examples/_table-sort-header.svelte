<script lang="ts">
  import { TableColumnFilterPanel, TableColumnSortButton } from '@fex-design/svelte/primitive/table'
  import ArrowDownIcon from '../../../icons/arrow-down.svelte'
  import ArrowUpIcon from '../../../icons/arrow-up.svelte'
  import MoveDownIcon from '../../../icons/move-down.svelte'
  import MoveUpIcon from '../../../icons/move-up.svelte'

  let {
    label,
    column,
    variant = 'default',
    filter = false,
  }: {
    label: string
    column: any
    variant?: 'default' | 'icons' | 'function'
    filter?: boolean
  } = $props()
</script>

{#snippet stateIcon({ sorted }: { sorted: 'none' | 'asc' | 'desc' })}
  <span class="inline-flex items-center -space-x-1.5">
    <MoveUpIcon class={sorted === 'asc' ? 'size-3 text-primary' : 'size-3 text-muted-foreground'} />
    <MoveDownIcon class={sorted === 'desc' ? 'size-3 text-primary' : 'size-3 text-muted-foreground'} />
  </span>
{/snippet}
{#snippet ascIcon()}<ArrowUpIcon class="size-4" />{/snippet}
{#snippet descIcon()}<ArrowDownIcon class="size-4" />{/snippet}

<!-- 表头「文字 + 排序按钮」的写法：按钮不参与省略，文字长了由 `TableHead ellipsis` 处理。 -->
<div class="flex items-center gap-1">
  <span>{label}</span>
  {#if variant === 'icons'}
    <TableColumnSortButton {column} icon={{ asc: ascIcon, desc: descIcon }} />
  {:else if variant === 'function'}
    <TableColumnSortButton {column} icon={stateIcon} />
  {:else}
    <TableColumnSortButton {column} />
  {/if}
  {#if filter}
    <TableColumnFilterPanel {column} />
  {/if}
</div>
