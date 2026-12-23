<script lang="ts">
  import type { RowSelectionState } from '@fex-design/svelte/primitive/table'
  import {
    CheckboxControl,
    CheckboxIndicator,
    CheckboxRoot,
  } from '@fex-design/svelte/primitive/checkbox'
  import { Radio, RadioGroup } from '@fex-design/svelte/primitive/radio'
  import {
    defaultTableFeatures,
    useTable,
    type ColumnDef,
  } from '@fex-design/svelte/primitive/table'
  import {
    ExampleFrame,
    RenderTable,
    selectionData,
    type SelectionPerson,
  } from './_table-example-utils'

  type SelectionType = 'checkbox' | 'radio'

  let type = $state<SelectionType>('checkbox')
  let hideSelectAll = $state(false)
  let rowSelection = $state<RowSelectionState>({})

  const columns = $derived<ColumnDef<typeof defaultTableFeatures, SelectionPerson>[]>([
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'department', header: 'Department' },
    { accessorKey: 'status', header: 'Status' },
  ])
  const table = useTable({
    data: selectionData,
    get columns() {
      return columns
    },
    getRowId: (row) => row.id,
    // 选择列由 rowSelection 组直接配置并自动插入；逐行禁选与提示文案走 getCheckboxProps。
    rowSelection: {
      get type() {
        return type
      },
      align: 'center',
      get hideSelectAll() {
        return hideSelectAll
      },
      getCheckboxProps: (row) => {
        const person = selectionData.find((item) => item.id === row.id)
        return person?.disabled
          ? { title: '该行由系统锁定，不可选择', label: `Select row ${person.name} (locked)` }
          : undefined
      },
      enableRowSelection: (row) => !row.original.disabled,
      get enableMultiRowSelection() {
        return type === 'checkbox'
      },
      get state() {
        return rowSelection
      },
      onRowSelectionChange: (updater) => {
        rowSelection = typeof updater === 'function' ? updater(rowSelection) : updater
      },
    },
  })
</script>

<div class="space-y-3">
  <div class="flex flex-wrap items-center gap-4">
    <RadioGroup
      orientation="horizontal"
      class="w-fit gap-3"
      value={type}
      onChange={(value) => {
        type = value as SelectionType
        rowSelection = {}
      }}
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
      <CheckboxRoot>
        <CheckboxControl
          checked={hideSelectAll}
          onchange={(event) => (hideSelectAll = event.currentTarget.checked)}
        />
        <CheckboxIndicator />
      </CheckboxRoot>
      隐藏表头全选
    </label>
  </div>
  <ExampleFrame>
    <RenderTable {table} />
  </ExampleFrame>
  <p class="text-xs text-muted-foreground">
    Selected: {Object.keys(rowSelection).join(', ') || 'none'}。有行禁选时全选容易误读，<code>hideSelectAll</code> 只保留行内勾选；默认会剪掉不在当前
    data 里的选中 key，跨页保留选中项显式传 <code>preserveSelectedRowKeys: true</code>。
  </p>
</div>
