<script setup lang="ts">
import { ref } from 'vue'
import { useTable, type PaginationState } from '@fex-design/vue/primitive/table'
import { ExampleFrame, RenderTable, paginationData } from './_table-example-utils'
import TablePaginationBar from './_table-pagination-bar.vue'
import { createPaginationColumns } from './pagination-parts'

const columns = createPaginationColumns()

// One state object drives both the table and the pagination bar, so the two can never disagree
// about which page is showing. `pageIndex` is 0-based (TanStack), `page` is 1-based (pagination).
const pagination = ref<PaginationState>({ pageIndex: 0, pageSize: 5 })
function setPagination(next: PaginationState | ((old: PaginationState) => PaginationState)) {
  pagination.value = typeof next === 'function' ? next(pagination.value) : next
}
const table = useTable({
  data: paginationData,
  columns,
  // 分页组：manualPagination 改 false 切客户端分页（封装默认 true 走服务端）。
  pagination: {
    manualPagination: false,
    state: pagination,
    onPaginationChange: setPagination,
  },
  getRowId: (row) => row.id,
})
const total = paginationData.length

function handleBarChange(value: { page: number; pageSize: number }) {
  setPagination({ pageIndex: value.page - 1, pageSize: value.pageSize })
}
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <ExampleFrame>
      <RenderTable :table="table" :scroll="{ x: 560 }" />
    </ExampleFrame>
    <!-- `total` is the pre-pagination row count; the pages array is TanStack's own count. -->
    <TablePaginationBar
      :total="total"
      :page="pagination.pageIndex + 1"
      :page-size="pagination.pageSize"
      @change="handleBarChange"
    />
  </div>
</template>
