<script setup lang="ts">
import { computed } from 'vue'
import { Table, useTable } from '@fex-design/vue/ui/table'
import { ExampleFrame, filterData } from './_table-example-utils'
import { createFacetColumns, renderFacetToolbar } from './facet-parts'

const table = useTable({
  data: filterData,
  columns: createFacetColumns(),
  getRowId: (row) => row.id,
  // 分面基于本地筛选结果计算：关掉封装默认的 manualFiltering。
  columnFilters: { manualFiltering: false },
})

const toolbar = computed(() => renderFacetToolbar(table))
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <ExampleFrame>
      <Table :table="table" :toolbar="toolbar" />
    </ExampleFrame>
    <p class="text-xs text-muted-foreground">
      分面派生模型基于其他列的筛选结果计算，所以计数会随筛选变化。客户端用
      <code>getFacetedUniqueValues</code> / <code>getFacetedMinMaxValues</code>；服务端模式把分面计数随筛选请求一并返回并写进
      <code>facetedUniqueValues</code> option。
    </p>
  </div>
</template>
