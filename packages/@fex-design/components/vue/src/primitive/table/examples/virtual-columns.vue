<script setup lang="ts">
import { computed } from 'vue'
import {
  FlexRender,
  TableCell,
  TableColumnVirtualizer,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  TableVirtualBody,
  defaultTableFeatures,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  useTable,
  type ColumnDef,
} from '@fex-design/vue/primitive/table'
import type { VirtualColumnWindow } from '@fex-design/core/table/use-table-options'
import { ExampleFrame, type TablePerson, virtualData } from './_table-example-utils'
import TableColGroup from './_table-col-group.vue'

const COLS = 30
const COL_WIDTH = 140
const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  ...Array.from({ length: COLS }, (_, index) => ({
    id: `metric-${index}`,
    header: `Metric ${index + 1}`,
    accessorFn: (row: TablePerson) => (row.progress + index) % 100,
    size: COL_WIDTH,
  })),
]
const table = useTable({
  data: virtualData.slice(0, 30),
  columns,
  getRowId: (row) => row.id,
})
const leafColumns = computed(() => getTableOrderedLeafColumns(table as any))
const headerGroups = computed(() => table.getHeaderGroups())
const tableRows = computed(() => table.getRowModel().rows)
const columnWidths = computed(() =>
  leafColumns.value.map((column: any) => column.getSize?.() ?? column.columnDef?.size ?? 150),
)

function headerIndex(header: any) {
  return leafColumns.value.findIndex((column: any) => column.id === header.column?.id)
}
function inWindow(index: number, window?: VirtualColumnWindow) {
  return !window?.virtualized || (index >= window.start && index < window.end)
}
function visibleHeaders(headers: any[], window?: VirtualColumnWindow) {
  return headers.filter((header) => inWindow(headerIndex(header), window))
}
function visibleCells(row: any, window?: VirtualColumnWindow) {
  const cells = getTableVisibleCells(table as any, row)
  return window?.virtualized ? cells.slice(window.start, window.end) : cells
}
function placeholderStyle(width: number | undefined) {
  return width === undefined ? undefined : { width: `${width}px`, padding: 0 }
}
function itemKey(_index: number, row: any) {
  return row.id
}
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <ExampleFrame>
      <TableRoot :scroll="{ x: (COLS + 1) * COL_WIDTH, y: 320 }">
        <TableColumnVirtualizer :widths="columnWidths" v-slot="{ columnWindow }">
          <TableColGroup :columns="leafColumns" :column-window="columnWindow" />
          <TableHeader>
            <TableRow v-for="headerGroup in headerGroups" :key="headerGroup.id">
              <TableHead
                v-if="columnWindow?.virtualized && columnWindow.leadingWidth > 0"
                aria-hidden="true"
                :style="placeholderStyle(columnWindow.leadingWidth)"
              />
              <TableHead v-for="header in visibleHeaders(headerGroup.headers, columnWindow)" :key="header.id" :colspan="header.colSpan">
                <FlexRender v-if="!header.isPlaceholder" :header="header" />
              </TableHead>
              <TableHead
                v-if="columnWindow?.virtualized && columnWindow.trailingWidth > 0"
                aria-hidden="true"
                :style="placeholderStyle(columnWindow.trailingWidth)"
              />
            </TableRow>
          </TableHeader>
          <TableVirtualBody :items="tableRows" :column-count="leafColumns.length" :get-item-key="itemKey">
            <template #default="{ item }">
              <TableRow :key="item.id">
                <TableCell
                  v-if="columnWindow?.virtualized && columnWindow.leadingWidth > 0"
                  aria-hidden="true"
                  :style="placeholderStyle(columnWindow.leadingWidth)"
                />
                <TableCell v-for="cell in visibleCells(item, columnWindow)" :key="cell.id">
                  <FlexRender :cell="cell" />
                </TableCell>
                <TableCell
                  v-if="columnWindow?.virtualized && columnWindow.trailingWidth > 0"
                  aria-hidden="true"
                  :style="placeholderStyle(columnWindow.trailingWidth)"
                />
              </TableRow>
            </template>
          </TableVirtualBody>
        </TableColumnVirtualizer>
      </TableRoot>
    </ExampleFrame>
    <p class="text-xs text-muted-foreground">列虚拟要求列宽确定：每列宽度固定，共 31 列，总宽约 4340px。外层 scroll.x 撑出横向滚动，只渲染横向可视区间的列。</p>
  </div>
</template>
