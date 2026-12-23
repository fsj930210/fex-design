<script setup lang="ts">
import { useTable } from '@fex-design/vue/primitive/table'
import { ExampleFrame, RenderTable, filterData } from './_table-example-utils'
import { createFilteringColumns } from './filtering-parts'

const table = useTable({
  data: filterData,
  columns: createFilteringColumns(),
  getRowId: (row) => row.id,
  // 列筛选本地计算：关掉封装默认的 manualFiltering。
  columnFilters: { manualFiltering: false },
})
</script>

<template>
  <ExampleFrame>
    <RenderTable :table="table" :scroll="{ x: 800 }" empty="No data" />
  </ExampleFrame>
</template>
