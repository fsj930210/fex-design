<script setup lang="ts">
import { computed, ref } from 'vue'
import { Radio, RadioGroup, type RadioValue } from '@fex-design/vue/ui/radio'
import {
  Table,
  defaultTableFeatures,
  getTableLeafColumns,
  useTable,
  type ColumnDef,
} from '@fex-design/vue/ui/table'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'

type ResizeMode = 'onChange' | 'onEnd'

const resizeMode = ref<ResizeMode>('onChange')
const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 220, minSize: 140 },
  { accessorKey: 'department', header: 'Department', size: 180 },
  { accessorKey: 'status', header: 'Status', enableResizing: false },
  { accessorKey: 'progress', header: 'Progress', size: 140 },
]
// 读数与渲染共享同一个实例：Table 用外部 table prop，不再自建。
const table = useTable({
  data: people,
  columns,
  getRowId: (row) => row.id,
  // 提交时机是 resizing feature 的 option，归进 columnResizing 组。
  columnResizing: { columnResizeMode: resizeMode },
})
const sizes = computed(() => {
  const leafColumns = getTableLeafColumns(table as any) as any[]
  return leafColumns
    .map((column: any) => `${column.id} ${Math.round(column.getSize())}px`)
    .join(' · ')
})

function onResizeModeChange(value: RadioValue) {
  resizeMode.value = value as ResizeMode
}
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <div class="flex flex-wrap items-center gap-3 text-xs">
      <span class="text-muted-foreground">提交时机</span>
      <RadioGroup
        :value="resizeMode"
        orientation="horizontal"
        @change="onResizeModeChange"
      >
        <label class="inline-flex items-center gap-1">
          <Radio value="onChange" />
          拖动中（onChange）
        </label>
        <label class="inline-flex items-center gap-1">
          <Radio value="onEnd" />
          松手后（onEnd）
        </label>
      </RadioGroup>
      <span v-if="resizeMode === 'onEnd'" class="text-muted-foreground">
        拖动时显示预览宽度，松手后提交
      </span>
      <span class="text-muted-foreground">Status 列已禁用调整</span>
    </div>
    <p class="m-0 text-xs text-muted-foreground">{{ sizes }}</p>
    <ExampleFrame>
      <Table :table="table" />
    </ExampleFrame>
  </div>
</template>
