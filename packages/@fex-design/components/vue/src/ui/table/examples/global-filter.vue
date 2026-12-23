<script setup lang="ts">
import { computed, ref } from 'vue'
import { Table, useTable } from '@fex-design/vue/ui/table'
import { ExampleFrame, filterData } from './_table-example-utils'
import { createGlobalFilterColumns, renderSearchToolbar } from './global-filter-parts'

const value = ref('')
const table = useTable({
  data: filterData,
  columns: createGlobalFilterColumns(),
  getRowId: (row) => row.id,
  // 全局筛选与列筛选共用 manualFiltering；这里要本地算，显式改回 false。
  columnFilters: { manualFiltering: false },
  globalFilter: { globalFilterFn: 'includesString', state: value },
})

function onSearchChange(payload: Event | string) {
  value.value = typeof payload === 'string' ? payload : (payload.target as HTMLInputElement).value
}

const toolbar = computed(() => renderSearchToolbar(value.value, onSearchChange))
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <ExampleFrame>
      <Table :table="table" :toolbar="toolbar" />
    </ExampleFrame>
    <p class="text-xs text-muted-foreground">
      顶部输入框调用 <code>table.setGlobalFilter</code>，一次输入同时匹配全部四列。全局筛选与列筛选共用
      <code>manualFiltering</code>：本地演示设为 <code>false</code>，服务端模式由默认
      <code>true</code> 接管并把筛选条件经 <code>onColumnFiltersChange</code> 发出。
    </p>
  </div>
</template>
