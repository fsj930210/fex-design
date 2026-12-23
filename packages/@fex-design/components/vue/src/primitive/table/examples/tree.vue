<script setup lang="ts">
import { getTableExpandedRowIds, getTableSubRows } from '@fex-design/core/table/tree'
import {
  defaultTableFeatures,
  getTableRowIndentStyle,
  useTable,
  type ColumnDef,
} from '@fex-design/vue/primitive/table'
import { ExampleFrame, RenderTable, treeTableData, type Team } from './_table-example-utils'

const INDENT = 20
const EXPAND_COLUMN_ID = 'expand'

const columns: ColumnDef<typeof defaultTableFeatures, Team>[] = [
  { accessorKey: 'name', header: 'Team', size: 260 },
  { accessorKey: 'lead', header: 'Lead', size: 180 },
  { accessorKey: 'headcount', header: 'Headcount', size: 120, meta: { align: 'end' } },
]

const table = useTable({
  data: treeTableData,
  columns,
  getSubRows: (row: Team) => getTableSubRows(row),
  getRowId: (row) => row.id,
  // 展开列由 expanded 组内置插入（id/size 交给工厂，缩进仍由 getCellProps 手动布点）。
  expanded: { id: EXPAND_COLUMN_ID, size: 60 },
  // `expanded: true` 会展开全部层级；只展开第一层就用 id 集合（antd `defaultExpandAllRows` 的等价物）。
  initialState: { expanded: getTableExpandedRowIds(treeTableData, { maxDepth: 1 }) },
})

function getRowProps(row: any) {
  return {
    class: row.getCanExpand() ? 'cursor-pointer' : undefined,
    onClick: (event: MouseEvent) => {
      if (!row.getCanExpand()) return
      if ((event.target as HTMLElement).closest('button')) return
      row.toggleExpanded()
    },
  }
}

function getCellProps(cell: any) {
  return cell.column.id === EXPAND_COLUMN_ID || cell.column.id === 'name'
    ? { style: getTableRowIndentStyle(cell.row, { size: INDENT }) }
    : undefined
}
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <p class="text-xs text-muted-foreground">
      传 <code>children</code> 字段的树：<code>getSubRows</code> 交给 TanStack，<code>initialState.expanded</code> 决定默认展开几层（这里是第一层）。展开列自动插入到最前，
      子行按 <code>row.depth</code> 缩进。
    </p>
    <ExampleFrame>
      <RenderTable :table="table" :get-row-props="getRowProps" :get-cell-props="getCellProps" />
    </ExampleFrame>
  </div>
</template>
