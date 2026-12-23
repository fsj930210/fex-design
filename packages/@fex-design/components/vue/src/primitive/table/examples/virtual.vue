<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button } from '@fex-design/vue/primitive/button'
import {
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  TableVirtualBody,
  defaultTableFeatures,
  FlexRender,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  useTable,
  type ColumnDef,
  type TableVirtualBodyHandle,
} from '@fex-design/vue/primitive/table'
import { ExampleFrame, type TablePerson, virtualData, virtualRowCount } from './_table-example-utils'
import TableColGroup from './_table-col-group.vue'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 240 },
  { accessorKey: 'department', header: 'Department', size: 200 },
  { accessorKey: 'status', header: 'Status', size: 160 },
  { accessorKey: 'progress', header: 'Progress', size: 160 },
]
const table = useTable({
  data: virtualData,
  columns,
  getRowId: (row) => row.id,
})
const virtualBody = ref<TableVirtualBodyHandle | null>(null)
const leafColumns = computed(() => getTableOrderedLeafColumns(table as any))
const headerGroups = computed(() => table.getHeaderGroups())
const tableRows = computed(() => table.getRowModel().rows)

function visibleCells(row: any) {
  return getTableVisibleCells(table as any, row)
}
function itemKey(_index: number, row: any) {
  return row.id
}
function scrollTo500() {
  virtualBody.value?.scrollToIndex(500, { align: 'start' })
}
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <Button variant="outlined" @click="scrollTo500">滚到第 500 行</Button>
    <ExampleFrame>
      <!-- 还是一个 <table>：表头在外层照常渲染并吸顶，只有表体换成虚拟化行。 -->
      <TableRoot :scroll="{ y: 320 }">
        <TableColGroup :columns="leafColumns" />
        <TableHeader>
          <TableRow v-for="headerGroup in headerGroups" :key="headerGroup.id">
            <TableHead v-for="header in headerGroup.headers" :key="header.id" :colspan="header.colSpan">
              <FlexRender v-if="!header.isPlaceholder" :header="header" />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableVirtualBody
          ref="virtualBody"
          :items="tableRows"
          :column-count="leafColumns.length"
          :get-item-key="itemKey"
        >
          <template #default="{ item }">
            <TableRow :key="item.id">
              <TableCell v-for="cell in visibleCells(item)" :key="cell.id">
                <FlexRender :cell="cell" />
              </TableCell>
            </TableRow>
          </template>
        </TableVirtualBody>
      </TableRoot>
    </ExampleFrame>
    <p class="text-xs text-muted-foreground">
      {{ virtualRowCount }} 行数据，DOM 里只有可视区间的行：`TableVirtualBody` 用 TanStack Virtual
      算出可视区间，未渲染的行由上下两条占位行撑出高度，列宽、表头吸附、pinned
      单元格都还是原生表格布局。定位某一行要用 `ref.scrollToIndex`（虚拟化接管可视区间，直接改
      `scrollTop` 会被下一帧纠正）。
    </p>
  </div>
</template>
