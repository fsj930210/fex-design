<script setup lang="ts">
import { computed, ref } from 'vue'
import { Table, useTable } from '@fex-design/vue/ui/table'
import { ExampleFrame, people } from './_table-example-utils'
import { createSortingColumns, renderSortingToolbar } from './sorting-parts'

const multi = ref(false)
const columns = createSortingColumns()
const table = useTable({
  data: people,
  columns,
  // 排序组：manualSorting 改 false 切客户端排序（封装默认 true 走服务端）。
  sorting: {
    // 单列 / 多列互斥：多列只是把 enableMultiSort 打开，点击追加不需要按 Shift。
    enableMultiSort: multi,
    // 关掉「必须按 Shift 才算追加」的默认推断：多列模式下直接点第二列就叠加。
    // enableMultiSort 为 false 时 getCanMultiSort 返回 false，这个事件不会被当成多列。
    isMultiSortEvent: () => true,
    manualSorting: false,
  },
  getRowId: (row) => row.id,
})
const toolbar = computed(() =>
  renderSortingToolbar(multi.value, () => {
    multi.value = !multi.value
    table.setSorting([])
  }),
)
</script>

<template>
  <ExampleFrame>
    <Table :table="table" :toolbar="toolbar" />
  </ExampleFrame>
</template>
