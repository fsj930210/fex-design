<script setup lang="ts">
import { ExampleFrame, filterData } from './_table-example-utils'
import { Table, useTable } from '@fex-design/vue/ui/table'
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
    <Table :table="table" :scroll="{ x: 800 }" />
  </ExampleFrame>
</template>
