<script setup lang="ts">
import { computed, ref } from 'vue'
import { ExampleFrame, remoteData } from './_table-example-utils'
import type {
  ColumnFiltersState,
  ColumnPinningState,
  ColumnVisibilityState,
  OnChangeFn,
  PaginationState,
  RowSelectionState,
  SortingState,
} from '@fex-design/vue/ui/table'
import { Table, useTable } from '@fex-design/vue/ui/table'
import { Pagination, type PaginationValue } from '@fex-design/vue/ui/pagination'
import { createServerInteractionColumns } from './server-interaction-parts'

/** TanStack 的 OnChangeFn 更新器可能是函数；本地等价实现，示例不依赖 tanstack 值导入。 */
function functionalUpdate<T>(updater: T | ((old: T) => T), current: T): T {
  return typeof updater === 'function' ? (updater as (old: T) => T)(current) : updater
}

/** 合并前后状态里出现过的列 id —— 就是本次要发给后端的字段。 */
function touchedColumns(before: readonly string[], after: readonly string[]): string[] {
  return [...new Set([...before, ...after])]
}

const log = ref('等待交互：排序 / 筛选 / 右键菜单 / 勾选 / 翻页')

/** 真实项目把 console.log 换成后端请求：列状态发给服务端，用返回的数据 setData。 */
function reportServer(action: string, columns: readonly string[], state: unknown) {
  const line = `${action} → 字段 [${columns.join(', ') || '—'}]`
  console.log('[server]', line, state)
  log.value = line
}

const columns = createServerInteractionColumns()

const sorting = ref<SortingState>([])
const columnFilters = ref<ColumnFiltersState>([])
const columnPinning = ref<ColumnPinningState>({ start: [], end: [] })
const columnVisibility = ref<ColumnVisibilityState>({})
const columnOrder = ref<string[]>(['__selection__', 'name', 'department', 'status'])
const rowSelection = ref<RowSelectionState>({})
const pagination = ref<PaginationState>({ pageIndex: 0, pageSize: 5 })

const onSortingChange: OnChangeFn<SortingState> = (updater) => {
  const next = functionalUpdate(updater, sorting.value)
  reportServer(
    'sort',
    touchedColumns(
      sorting.value.map((s) => s.id),
      next.map((s) => s.id),
    ),
    next,
  )
  sorting.value = next
}
const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = (updater) => {
  const next = functionalUpdate(updater, columnFilters.value)
  reportServer(
    'filter',
    touchedColumns(
      columnFilters.value.map((f) => f.id),
      next.map((f) => f.id),
    ),
    next,
  )
  columnFilters.value = next
}
const onColumnPinningChange: OnChangeFn<ColumnPinningState> = (updater) => {
  const next = functionalUpdate(updater, columnPinning.value)
  const before = [...(columnPinning.value.start ?? []), ...(columnPinning.value.end ?? [])]
  const after = [...(next.start ?? []), ...(next.end ?? [])]
  reportServer('pin', touchedColumns(before, after), next)
  columnPinning.value = next
}
const onColumnVisibilityChange: OnChangeFn<ColumnVisibilityState> = (updater) => {
  const next = functionalUpdate(updater, columnVisibility.value)
  reportServer(
    'visibility',
    touchedColumns(Object.keys(columnVisibility.value), Object.keys(next)),
    next,
  )
  columnVisibility.value = next
}
const onColumnOrderChange: OnChangeFn<string[]> = (updater) => {
  const next = functionalUpdate(updater, columnOrder.value)
  reportServer('order', next, next)
  columnOrder.value = next
}
const onRowSelectionChange: OnChangeFn<RowSelectionState> = (updater) => {
  const next = functionalUpdate(updater, rowSelection.value)
  reportServer(
    'select',
    Object.keys(next).filter((id) => next[id]),
    next,
  )
  rowSelection.value = next
}
const onPaginationChange: OnChangeFn<PaginationState> = (updater) => {
  const next = functionalUpdate(updater, pagination.value)
  reportServer('paginate', [], next)
  pagination.value = next
}

// 服务端模式：表格只拿当前页数据，total 仍是全量；切页时由服务端返回对应切片。
const pageData = computed(() =>
  remoteData.slice(
    pagination.value.pageIndex * pagination.value.pageSize,
    (pagination.value.pageIndex + 1) * pagination.value.pageSize,
  ),
)
const table = useTable({
  data: pageData,
  columns,
  getRowId: (row) => row.id,
  // 服务端模式（封装默认 manual* = true）：全部受控切片与回调归进对应组，state 不再扁平传。
  sorting: { state: sorting, onSortingChange },
  columnFilters: { state: columnFilters, onColumnFiltersChange },
  columnPinning: { state: columnPinning, onColumnPinningChange },
  columnVisibility: { state: columnVisibility, onColumnVisibilityChange },
  columnOrder: { state: columnOrder, onColumnOrderChange },
  // 选择列由工厂提供，关掉自动插入。
  rowSelection: { state: rowSelection, onRowSelectionChange },
  pagination: { state: pagination, onPaginationChange },
})

function onStandalonePaginationChange(value: PaginationValue) {
  onPaginationChange({ pageIndex: value.page - 1, pageSize: value.pageSize })
}
</script>

<template>
  <div class="w-full min-w-0 space-y-2">
    <ExampleFrame>
      <Table
        :table="table"
        :scroll="{ x: 720, y: 240 }"
        :context-menu="{ items: ['pin', 'move-left', 'move-right', 'visibility', 'autosize', 'autosize-all', 'reset-size'] }"
      />
    </ExampleFrame>
    <Pagination
      :total="remoteData.length"
      :page="pagination.pageIndex + 1"
      :page-size="pagination.pageSize"
      show-total
      show-size-changer
      :page-size-options="[5, 10, 20, 100]"
      show-quick-jumper
      @change="onStandalonePaginationChange"
    />
    <p class="text-xs text-muted-foreground">
      最近交互：{{ log }}（打开控制台查看完整请求参数）
    </p>
    <p class="text-xs text-muted-foreground">
      所有交互都走受控 state + onXxxChange：回调里先算出发生变化的字段，console.log
      处替换为后端请求， 再用服务端返回的数据更新表格。示例仍用本地数据即时反馈，便于对照。
    </p>
  </div>
</template>
