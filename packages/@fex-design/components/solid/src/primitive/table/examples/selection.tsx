import { ExampleFrame, RenderTable, selectionData, type SelectionPerson } from './_table-example-utils'
import { createMemo, createSignal } from 'solid-js'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxRoot,
} from '@fex-design/solid/primitive/checkbox'
import { Radio, RadioGroup } from '@fex-design/solid/primitive/radio'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
  type RowSelectionState,
} from '@fex-design/solid/primitive/table'

type SelectionType = 'checkbox' | 'radio'

export function SelectionExample() {
  const [type, setType] = createSignal<SelectionType>('checkbox')
  const [hideSelectAll, setHideSelectAll] = createSignal(false)
  const [rowSelection, setRowSelection] = createSignal<RowSelectionState>({})
  const columns = createMemo<ColumnDef<typeof defaultTableFeatures, SelectionPerson>[]>(() => [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'department', header: 'Department' },
    { accessorKey: 'status', header: 'Status' },
  ])
  const table = useTable<typeof defaultTableFeatures, SelectionPerson>(() => ({
    data: selectionData,
    columns: columns(),
    getRowId: (row) => row.id,
    // 选择列由 rowSelection 组直接配置并自动插入；逐行禁选与提示文案走 getCheckboxProps。
    rowSelection: {
      type: type(),
      align: 'center',
      hideSelectAll: hideSelectAll(),
      getCheckboxProps: (row) => {
        const person = selectionData.find((item) => item.id === row.id)
        return person?.disabled
          ? { title: '该行由系统锁定，不可选择', label: `Select row ${person.name} (locked)` }
          : undefined
      },
      enableRowSelection: (row) => !row.original.disabled,
      enableMultiRowSelection: type() === 'checkbox',
      state: rowSelection(),
      onRowSelectionChange: setRowSelection,
    },
  }))
  return (
    <div class="space-y-3">
      <div class="flex flex-wrap items-center gap-4">
        <RadioGroup
          orientation="horizontal"
          class="w-fit gap-3"
          value={type()}
          onChange={(value) => {
            setType(value as SelectionType)
            setRowSelection({})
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
              checked={hideSelectAll()}
              onChange={(event) => setHideSelectAll(event.currentTarget.checked)}
            />
            <CheckboxIndicator />
          </CheckboxRoot>
          隐藏表头全选
        </label>
      </div>
      <ExampleFrame>
        <RenderTable table={table} />
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">
        Selected: {Object.keys(rowSelection()).join(', ') || 'none'}
        。有行禁选时全选容易误读，<code>hideSelectAll</code> 只保留行内勾选；默认会剪掉不在当前
        data 里的选中 key，跨页保留选中项显式传 <code>preserveSelectedRowKeys: true</code>。
      </p>
    </div>
  )
}
