<script setup lang="ts">
import { computed } from 'vue'
import {
  FlexRender,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  useTable,
} from '@fex-design/vue/primitive/table'
import TableColGroup from './_table-col-group.vue'
import { ExampleFrame, groupingData } from './_table-example-utils'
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

const rows = computed(() => table.getRowModel().rows)
const headerGroups = computed(() => table.getHeaderGroups())
const leafColumns = computed(() => getTableOrderedLeafColumns(table))
</script>

<template>
  <ExampleFrame>
    <TableRoot class="min-w-[560px]">
      <TableColGroup :columns="leafColumns" />
      <TableHeader>
        <TableRow v-for="group in headerGroups" :key="group.id">
          <TableHead v-for="header in group.headers" :key="header.id" :colspan="header.colSpan">
            <FlexRender v-if="!header.isPlaceholder" :header="header" />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="row in rows" :key="row.id">
          <TableCell v-for="cell in getTableVisibleCells(table, row)" :key="cell.id">
            <FlexRender :cell="cell" />
          </TableCell>
        </TableRow>
      </TableBody>
    </TableRoot>
  </ExampleFrame>
</template>
