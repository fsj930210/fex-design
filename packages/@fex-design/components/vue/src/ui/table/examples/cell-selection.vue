<script setup lang="ts">
import { Table, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/vue/ui/table'
import { ExampleFrame, filterData, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'progress', header: 'Progress', cell: ({ getValue }) => `${getValue<number>()}%` },
]

const table = useTable({
  data: filterData,
  columns,
  getRowId: (row) => row.id,
  // initialState 给一块初始选区，点击/拖拽后由 feature 的 atom 接管，高亮跟着选择走。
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

function onCell(cell: any) {
  return {
    'data-selected': cell.getIsSelected?.() ? '' : undefined,
    class: cell.getIsSelected?.() ? 'bg-primary/25 ring-1 ring-inset ring-primary/50' : undefined,
    onMousedown: cell.getSelectionStartHandler?.(),
    onMouseenter: cell.getSelectionExtendHandler?.(),
  }
}
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <ExampleFrame>
      <Table :table="table" :on-cell="onCell" />
    </ExampleFrame>
    <p class="text-xs text-muted-foreground">
      点击单元格选中，按住拖动框选，Shift 扩选、Ctrl/Cmd 加选。<code>cellSelectionFeature</code> 提供<code> cell.getIsSelected()</code> 与 <code>table.getSelectedCellRangesData()</code>，选择状态由 feature 管理，按需读取。
    </p>
  </div>
</template>
