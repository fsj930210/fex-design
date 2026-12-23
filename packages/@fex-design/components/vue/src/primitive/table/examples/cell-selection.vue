<script setup lang="ts">
import { computed } from 'vue'
import { ExampleFrame, filterData, type TablePerson } from './_table-example-utils'
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  defaultTableFeatures,
  FlexRender,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  useTable,
  type ColumnDef,
} from '@fex-design/vue/primitive/table'
import TableColGroup from './_table-col-group.vue'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'progress', header: 'Progress', cell: ({ getValue }) => `${getValue<number>()}%` },
]

/** 单元格选区：点击/拖拽接线 feature 的 handler，高亮跟着选择走。 */
const table = useTable({
  data: filterData,
  columns,
  getRowId: (row) => row.id,
  // initialState 给一块初始选区，点击/拖拽后由 feature 的 atom 接管。
  initialState: {
    cellSelection: [
      {
        anchorColumnId: 'department',
        anchorRowId: 'f-02',
        focusColumnId: 'status',
        focusRowId: 'f-03',
      },
    ],
  },
})
const leafColumns = computed(() => getTableOrderedLeafColumns(table as any))
const headerGroups = computed(() => table.getHeaderGroups())
const rows = computed(() => table.getRowModel().rows)

function visibleCells(row: any) {
  return getTableVisibleCells(table as any, row)
}
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <ExampleFrame>
      <TableRoot>
        <TableColGroup :columns="leafColumns" />
        <TableHeader>
          <TableRow v-for="headerGroup in headerGroups" :key="headerGroup.id">
            <TableHead v-for="header in headerGroup.headers" :key="header.id">
              <FlexRender v-if="!header.isPlaceholder" :header="header" />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="row in rows" :key="row.id">
            <TableCell
              v-for="cell in visibleCells(row)"
              :key="cell.id"
              :data-selected="cell.getIsSelected?.() ? '' : undefined"
              class="data-[selected]:bg-primary/25 data-[selected]:ring-1 data-[selected]:ring-inset data-[selected]:ring-primary/50"
              @mousedown="cell.getSelectionStartHandler?.()?.($event)"
              @mouseenter="cell.getSelectionExtendHandler?.()?.($event)"
            >
              <FlexRender :cell="cell" />
            </TableCell>
          </TableRow>
        </TableBody>
      </TableRoot>
    </ExampleFrame>
    <p class="text-xs text-muted-foreground">
      点击单元格选中，按住拖动框选，Shift 扩选、Ctrl/Cmd 加选。<code>cellSelectionFeature</code> 提供
      <code> cell.getIsSelected()</code> 与 <code>table.getSelectedCellRangesData()</code>，选择状态由 feature 管理，按需读取。
    </p>
  </div>
</template>
