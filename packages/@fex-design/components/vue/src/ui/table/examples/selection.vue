<script setup lang="ts">
import { computed, ref } from 'vue'
import { ExampleFrame, selectionData, type SelectionPerson } from './_table-example-utils'
import { Checkbox } from '@fex-design/vue/ui/checkbox'
import { Radio, RadioGroup, type RadioValue } from '@fex-design/vue/ui/radio'
import {
  Table,
  defaultTableFeatures,
  useTable,
  type ColumnDef,
  type OnChangeFn,
  type RowSelectionState,
} from '@fex-design/vue/ui/table'

type SelectionType = 'checkbox' | 'radio'

const type = ref<SelectionType>('checkbox')
const hideSelectAll = ref(false)
const rowSelection = ref<RowSelectionState>({})

const columns = computed<ColumnDef<typeof defaultTableFeatures, SelectionPerson>[]>(() => [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
])

const onRowSelectionChange: OnChangeFn<RowSelectionState> = (updater) => {
  rowSelection.value =
    typeof updater === 'function' ? updater(rowSelection.value) : updater
}

// 组配置整体放进 computed：type / hideSelectAll 是普通值，放进 computed 才会驱动重解析。
const rowSelectionConfig = computed(() => ({
  type: type.value,
  align: 'center',
  hideSelectAll: hideSelectAll.value,
  getCheckboxProps: (row) => {
    const person = selectionData.find((item) => item.id === row.id)
    return person?.disabled
      ? { title: '该行由系统锁定，不可选择', label: `Select row ${person.name} (locked)` }
      : undefined
  },
  enableRowSelection: (row: any) => !row.original.disabled,
  enableMultiRowSelection: type.value === 'checkbox',
  state: rowSelection.value,
  onRowSelectionChange,
}))

const table = useTable({
  data: selectionData,
  columns,
  getRowId: (row) => row.id,
  // 选择列由 rowSelection 组直接配置并自动插入；受控 state 与可选行照旧走 TanStack 原生选项。
  rowSelection: rowSelectionConfig,
})

function onTypeChange(value: RadioValue) {
  type.value = value as SelectionType
  rowSelection.value = {}
}
function onHideSelectAllChange(event: Event) {
  hideSelectAll.value = (event.target as HTMLInputElement).checked
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center gap-4">
      <RadioGroup
        orientation="horizontal"
        class="w-fit gap-3"
        :value="type"
        @change="onTypeChange"
      >
        <label class="inline-flex items-center gap-2 text-sm">
          <Radio value="checkbox" />
          Checkbox
        </label>
        <label class="inline-flex items-center gap-2 text-sm">
          <Radio value="radio" />
          radio
        </label>
      </RadioGroup>
      <label class="inline-flex items-center gap-2 text-sm">
        <Checkbox :checked="hideSelectAll" @change="onHideSelectAllChange" />
        隐藏表头全选
      </label>
    </div>
    <ExampleFrame>
      <Table :table="table" />
    </ExampleFrame>
    <p class="text-xs text-muted-foreground">
      Selected: {{ Object.keys(rowSelection).join(', ') || 'none' }}。有行禁选时全选容易误读，<code>hideSelectAll</code> 只保留行内勾选；默认会剪掉不在当前
      data 里的选中 key，跨页保留选中项显式传 <code>preserveSelectedRowKeys: true</code>。
    </p>
  </div>
</template>
