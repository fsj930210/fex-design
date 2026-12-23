<script setup lang="ts">
import { ref } from 'vue'
import {
  Table,
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/vue/ui/table'
import { Checkbox } from '@fex-design/vue/ui/checkbox'
import { ExampleFrame, managedPeople, type ManagedPerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, ManagedPerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  { accessorKey: 'department', header: 'Department', size: 170 },
  { accessorKey: 'location', header: 'Location', size: 160 },
  { accessorKey: 'status', header: 'Status', size: 130 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 140,
    meta: { align: 'end' },
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

const table = useTable({
  data: managedPeople,
  columns,
  getRowId: (row) => row.id,
})
const border = ref(false)
const striped = ref(true)
function onBorderChange(event: Event) {
  border.value = (event.target as HTMLInputElement).checked
}
function onStripedChange(event: Event) {
  striped.value = (event.target as HTMLInputElement).checked
}
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <div class="flex flex-wrap items-center gap-3 text-xs">
      <Checkbox :checked="border" @change="onBorderChange">边框</Checkbox>
      <Checkbox :checked="striped" @change="onStripedChange">斑马纹</Checkbox>
    </div>
    <ExampleFrame>
      <Table :table="table" :border="border" :striped="striped" />
    </ExampleFrame>
    <p class="text-xs text-muted-foreground">
      <code>border</code> 给每个单元格画网格线并关掉表头短竖线，<code>striped</code>
      给偶数行加底色；两个开关互不依赖，颜色分别由 <code>--table-border-color</code> 与
      <code>--table-striped-background</code> 控制。
    </p>
  </div>
</template>
