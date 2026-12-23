<script lang="ts">
  import { createAttachmentKey } from 'svelte/attachments'
  import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/svelte/primitive/table'
  import type { useSortable } from '@fex-design/svelte/primitive/sortable'
  import { cn } from '@fex-design/utils'
  import { RenderTable, type TablePerson } from './_table-example-utils'

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'department', header: 'Department' },
    { accessorKey: 'status', header: 'Status' },
  ]

  type Sortable = ReturnType<typeof useSortable<Record<string, string[]>>>

  let {
    tableId,
    title,
    rows,
    sortable,
  }: {
    tableId: string
    title: string
    rows: TablePerson[]
    sortable: Sortable
  } = $props()

  const table = useTable({
    get data() {
      return rows
    },
    columns,
    getRowId: (row) => row.id,
  })
  const containerProps = $derived(sortable.getContainerProps(tableId))
  const motionKey = createAttachmentKey()
</script>

<section {...containerProps} class={cn('min-w-0 flex-1 rounded-lg border p-3')}>
  <strong class="mb-2 block text-sm">{title}</strong>
  <RenderTable
    {table}
    getRowProps={(row) => {
      const props = sortable.getItemProps(String(row.id), tableId)
      return {
        ...props,
        // 行本身不挂 motion style：<td> 已带同一份 FLIP 位移/透明度，避免 tr + td 嵌套 transform 翻倍。
        style: undefined,
        class: cn('cursor-grab touch-none'),
      }
    }}
    getCellProps={(cell) => ({
      [motionKey]: (element: HTMLElement) => {
        sortable.registerMotionTarget(String(cell.row.id), element)
      },
      style: sortable.getMotionStyle(String(cell.row.id)),
    })}
  />
</section>
