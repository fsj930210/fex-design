<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSortable } from '@fex-design/vue/primitive/sortable'
import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/vue/primitive/table'
import { ExampleFrame, type TablePerson } from './_table-example-utils'
import BoardTable from './_board-table.vue'
import TableRowDragOverlay from './_table-row-drag-overlay.vue'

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

/** 跨表行拖拽 = sortable 多容器：把「区域」换成「表」，无需新的拖拽算法。 */
const board = ref<Board>(initial)
// items 是「已提交顺序」，拖拽中保持不变；previewItems 只用于渲染。
const ids = computed<Record<string, string[]>>(() =>
  Object.fromEntries(
    Object.entries(board.value).map(([tableId, rows]) => [tableId, rows.map((row) => row.id)]),
  ),
)
const sortable = useSortable<Record<string, string[]>>(() => ({
  items: ids.value,
  onChange: (next) => {
    const byId = new Map(Object.values(board.value).flat().map((row) => [row.id, row]))
    board.value = Object.fromEntries(
      Object.entries(next).map(([tableId, tableIds]) => [
        tableId,
        tableIds
          .map((id) => byId.get(String(id))!)
          .filter(Boolean),
      ]),
    ) as Board
  },
}))

const allRows = computed(() => Object.values(board.value).flat())
const byId = computed(() => new Map(allRows.value.map((row) => [row.id, row])))
const previewBoard = computed<Board>(() =>
  Object.fromEntries(
    Object.entries(sortable.previewItems.value).map(([tableId, rowIds]) => [
      tableId,
      rowIds.map((id) => byId.value.get(String(id))!).filter(Boolean),
    ]),
  ),
)
const overlayTable = useTable({
  data: computed(() => allRows.value),
  columns,
  getRowId: (row: TablePerson) => row.id,
})
const activeId = computed(() => (sortable.activeId.value ? String(sortable.activeId.value) : null))
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <ExampleFrame>
      <div class="flex gap-4">
        <BoardTable
          table-id="backlog"
          title="待处理"
          :rows="previewBoard.backlog ?? []"
          :sortable="sortable"
        />
        <BoardTable
          table-id="done"
          title="已完成"
          :rows="previewBoard.done ?? []"
          :sortable="sortable"
        />
      </div>
    </ExampleFrame>
    <Teleport to="body">
      <TableRowDragOverlay
        v-if="activeId"
        :table="overlayTable"
        :row-id="activeId"
        :style="sortable.getOverlayStyle()"
      />
    </Teleport>
    <p class="text-xs text-muted-foreground">
      两个表共享同一个 <code>useSortable</code> 实例，每个表是一个 sortable 容器（containerId =
      表名）。 跨表拖动由 core 的跨容器 splice 移动统一处理：<code>previewItems</code> 在拖拽中实时重排两表，
      跟随指针的浮层复刻整行；<code>onChange</code> 在松手时一次性提交完整分表顺序。
    </p>
  </div>
</template>
