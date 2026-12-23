<script setup lang="ts">
import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/vue/primitive/table'
import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
]

const sectionTitleClassName = 'text-xs font-medium text-muted-foreground'

const table = useTable({ data: people, columns, getRowId: (row) => row.id })
const emptyTable = useTable({
  data: [] as TablePerson[],
  columns,
  getRowId: (row) => row.id,
})
const loadingTable = useTable({ data: people, columns, getRowId: (row) => row.id })
</script>

<template>
  <div class="w-full min-w-0 space-y-4">
    <p class="text-xs text-muted-foreground">
      空态是 body 里一行 <code>colSpan</code> 到所有列的单元格；加载态是 body 区域上的覆盖层（项目
      <code>Spinner</code>），表头不被遮住、行不卸载，刷新时不塌高度也不丢滚动位置。
    </p>
    <div class="space-y-2">
      <p :class="sectionTitleClassName">普通数据</p>
      <ExampleFrame>
        <RenderTable :table="table" />
      </ExampleFrame>
    </div>
    <div class="space-y-2">
      <p :class="sectionTitleClassName">空数据：body 里一行 colSpan 到所有列</p>
      <ExampleFrame>
        <RenderTable :table="emptyTable" empty="No data" />
      </ExampleFrame>
    </div>
    <div class="space-y-2">
      <p :class="sectionTitleClassName">加载中：body 区覆盖，表头常驻、行不消失</p>
      <ExampleFrame>
        <RenderTable :table="loadingTable" :loading="{ spinning: true, label: 'Loading…' }" />
      </ExampleFrame>
    </div>
  </div>
</template>
