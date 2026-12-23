<script setup lang="ts">
import { ExampleFrame, groupingData } from './_table-example-utils'
import { Table, useTable } from '@fex-design/vue/ui/table'
import { createGroupingColumns } from './grouping-parts'

const columns = createGroupingColumns()

const table = useTable({
  data: groupingData,
  columns,
  getRowId: (row) => row.id,
  // 分组与分组行的展开都本地计算：关掉封装默认的 manual*。
  // groupedColumnMode: false 阻止分组列被重排到最前，展开列才能稳定停在首列。
  grouping: { manualGrouping: false, groupedColumnMode: false },
  // 展开列由 useTable 自动插入到最前，无需手写 createExpandColumn。
  expanded: {},
  initialState: { grouping: ['department'], expanded: true },
})
</script>

<template>
  <ExampleFrame>
    <Table :table="table" :scroll="{ x: 560 }" />
  </ExampleFrame>
</template>
