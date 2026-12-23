<script setup lang="ts">
import { ref } from 'vue'
import { ExampleFrame, paginationData } from './_table-example-utils'
import { Table, useTable, type PaginationState } from '@fex-design/vue/ui/table'
import { createPaginationColumns } from './pagination-parts'

const columns = createPaginationColumns()

// One state object drives both the table and the pagination bar, so the two can never disagree
// about which page is showing. `pageIndex` is 0-based (TanStack), `page` is 1-based (pagination).
const pagination = ref<PaginationState>({ pageIndex: 0, pageSize: 5 })
function onPaginationChange(
  updater: PaginationState | ((old: PaginationState) => PaginationState),
) {
  pagination.value = typeof updater === 'function' ? updater(pagination.value) : updater
}
const table = useTable({
  data: paginationData,
  columns,
  // 分页组：manualPagination 改 false 切客户端分页（封装默认 true 走服务端）。
  pagination: {
    manualPagination: false,
    state: pagination,
    onPaginationChange,
  },
  getRowId: (row) => row.id,
})
</script>

<template>
  <ExampleFrame>
    <Table
      :table="table"
      :pagination="{
        total: paginationData.length,
        pageSizeOptions: [5, 10, 20],
        showSizeChanger: true,
        showTotal: true,
        showQuickJumper: true,
      }"
      :scroll="{ x: 560 }"
    />
  </ExampleFrame>
</template>
