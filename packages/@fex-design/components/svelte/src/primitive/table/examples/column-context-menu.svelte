<script lang="ts">
  import {
    defaultTableFeatures,
    renderComponent,
    useTable,
    type ColumnDef,
  } from '@fex-design/svelte/primitive/table'
  import SortHeader from './_table-sort-header.svelte'
  import HeaderContextMenu from './_table-header-context-menu.svelte'
  import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

  const sortableHeader = (label: string) => ({ column }: { column: any }) =>
    renderComponent(SortHeader, { label, column })

  let lastAction = $state('右键任意表头打开菜单')
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: sortableHeader('Name') },
    { accessorKey: 'department', header: sortableHeader('Department') },
    { accessorKey: 'status', header: sortableHeader('Status') },
    {
      accessorKey: 'progress',
      header: sortableHeader('Progress'),
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ]
  const table = useTable({
    data: people,
    columns,
    getRowId: (row) => row.id,
    // 菜单里的 Sort 子项与表头排序按钮都要本地排序生效。
    sorting: { manualSorting: false },
  })
</script>

{#snippet wrapHeader(header: any, headCell: any, index: number)}
  <!-- 每个表头都是右键触发区（整块 th 都能右键）。 -->
  <HeaderContextMenu
    column={header.column}
    {table}
    onOpen={() => (lastAction = `已打开「${header.column.id}」列的右键菜单`)}
  >
    {#snippet children(extra)}
      {@render headCell(header, index, extra)}
    {/snippet}
  </HeaderContextMenu>
{/snippet}

<div class="space-y-2">
  <p class="text-xs text-muted-foreground">{lastAction}</p>
  <ExampleFrame>
    <RenderTable {table} {wrapHeader} />
  </ExampleFrame>
  <p class="text-xs text-muted-foreground">
    菜单项：Sort 子菜单（无排序 / 升序 / 降序，图标与表头排序按钮一致）、Pin column 子菜单（No
    Pin / Pin Left / Pin
    Right，当前项禁用）、左右移动、显隐子菜单、Autosize、重置尺寸、重置列。右键整块表头即可触发，也支持
    Shift + F10 / ContextMenu 键。
  </p>
</div>
