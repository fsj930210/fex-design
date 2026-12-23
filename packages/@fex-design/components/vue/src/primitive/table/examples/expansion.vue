<script setup lang="ts">
import {
  defaultTableFeatures,
  getTableRowIndentStyle,
  useTable,
  type ColumnDef,
} from '@fex-design/vue/primitive/table'
import { ExampleFrame, RenderTable, expandTreeData, type TreePerson } from './_table-example-utils'

const INDENT = 20
const EXPAND_COLUMN_ID = 'expand'

const columns: ColumnDef<typeof defaultTableFeatures, TreePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
]

const table = useTable({
  data: expandTreeData,
  columns,
  getSubRows: (row: TreePerson) => row.children,
  getRowId: (row) => row.id,
  // 展开列由 expanded 组内置插入（id/size 交给工厂，缩进仍由 getCellProps 手动布点）。
  expanded: { id: EXPAND_COLUMN_ID, size: 60 },
  initialState: { expanded: { 'p-01': true, 'p-01-b': true } },
})

function getCellProps(cell: any) {
  return cell.column.id === EXPAND_COLUMN_ID || cell.column.id === 'name'
    ? { style: getTableRowIndentStyle(cell.row, { size: INDENT }) }
    : undefined
}
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <p class="text-xs text-muted-foreground">子行按 row.depth 逐层缩进 20px（expanded.indent 内置，默认 20，传 false 关闭）：展开按钮列与 Name 列一起右移，Department 保持对齐；开启后需给展开列留足宽度。</p>
    <ExampleFrame>
      <RenderTable :table="table" :get-cell-props="getCellProps" />
    </ExampleFrame>
  </div>
</template>
