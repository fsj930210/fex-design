<script setup lang="ts">
import { ref } from 'vue'
import { useTable } from '@fex-design/vue/primitive/table'
import { ExampleFrame, people, RenderTable } from './_table-example-utils'
import { createSortingColumns } from './sorting-parts'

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

function toggleMulti() {
  multi.value = !multi.value
  table.setSorting([])
}
</script>

<template>
  <ExampleFrame>
    <div class="mb-3 flex items-center gap-3 text-xs">
      <button
        type="button"
        class="shrink-0 whitespace-nowrap rounded border border-border px-2 py-1"
        @click="toggleMulti"
      >
        {{ multi ? '多列排序' : '单列排序' }}
      </button>
      <span class="text-muted-foreground">{{
        multi
          ? '依次点击多个表头叠加排序，无需按 Shift。'
          : '点击表头切换升序 / 降序 / 取消，再次点击其他列会替换当前排序。'
      }}</span>
    </div>
    <RenderTable :table="table" />
  </ExampleFrame>
</template>
