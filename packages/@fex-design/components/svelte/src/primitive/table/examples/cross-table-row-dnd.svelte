<script lang="ts">
  import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/svelte/primitive/table'
  import { useSortable } from '@fex-design/svelte/primitive/sortable'
  import BoardTable from './_table-board-table.svelte'
  import RowDragOverlay from './_table-row-drag-overlay.svelte'
  import { ExampleFrame, type TablePerson } from './_table-example-utils'

  type Board = Record<string, TablePerson[]>

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'department', header: 'Department' },
    { accessorKey: 'status', header: 'Status' },
  ]

  const initial: Board = {
    backlog: [
      { id: 'a-1', name: 'Ada', department: 'Engineering', status: 'active', progress: 30 },
      { id: 'a-2', name: 'Grace', department: 'Platform', status: 'active', progress: 50 },
    ],
    done: [{ id: 'd-1', name: 'Alan', department: 'Research', status: 'paused', progress: 80 }],
  }

  let board = $state<Board>(initial)

  // items 是「已提交顺序」，拖拽中保持不变；previewItems 只用于渲染。
  const ids = $derived(
    Object.fromEntries(
      Object.entries(board).map(([tableId, rows]) => [tableId, rows.map((row) => row.id)]),
    ) as Record<string, string[]>,
  )
  const sortable = useSortable<Record<string, string[]>>({
    get items() {
      return ids
    },
    onChange: (next) => {
      const byId = new Map(Object.values(board).flat().map((row) => [row.id, row]))
      board = Object.fromEntries(
        Object.entries(next).map(([tableId, tableIds]) => [
          tableId,
          tableIds.map((id) => byId.get(String(id))!).filter(Boolean),
        ]),
      )
    },
  })

  const allRows = $derived(Object.values(board).flat())
  const byId = $derived(new Map(allRows.map((row) => [row.id, row])))
  const previewBoard = $derived(
    Object.fromEntries(
      Object.entries(sortable.previewItems as Record<string, string[]>).map(([tableId, rowIds]) => [
        tableId,
        rowIds.map((id) => byId.get(String(id))!).filter(Boolean),
      ]),
    ) as Board,
  )
  const overlayTable = useTable({
    get data() {
      return allRows
    },
    columns,
    getRowId: (row) => row.id,
  })
</script>

<div class="w-full min-w-0 space-y-3">
  <ExampleFrame>
    <div class="flex gap-4">
      <BoardTable tableId="backlog" title="待处理" rows={previewBoard.backlog ?? []} {sortable} />
      <BoardTable tableId="done" title="已完成" rows={previewBoard.done ?? []} {sortable} />
    </div>
  </ExampleFrame>
  {#if sortable.activeId}
    <RowDragOverlay
      table={overlayTable}
      rowId={String(sortable.activeId)}
      style={sortable.getOverlayStyle()}
    />
  {/if}
  <p class="text-xs text-muted-foreground">
    两个表共享同一个 <code>useSortable</code> 实例，每个表是一个 sortable 容器（containerId = 表名）。 跨表拖动由 core 的跨容器 splice 移动统一处理：<code>previewItems</code> 在拖拽中实时重排两表，跟随指针的浮层复刻整行；<code>onChange</code> 在松手时一次性提交完整分表顺序。
  </p>
</div>
