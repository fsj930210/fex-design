import { ExampleFrame, selectionData, type SelectionPerson } from './_table-example-utils'
import { createSignal } from 'solid-js'
import { Checkbox } from '@fex-design/solid/ui/checkbox'
import { Radio, RadioGroup } from '@fex-design/solid/ui/radio'
import {
  defaultTableFeatures,
  Table,
  useTable,
  type ColumnDef,
  type RowSelectionState,
} from '@fex-design/solid/ui/table'

type SelectionType = 'checkbox' | 'radio'

export function SelectionExample() {
  const [type, setType] = createSignal<SelectionType>('checkbox')
  const [hideSelectAll, setHideSelectAll] = createSignal(false)
  const [rowSelection, setRowSelection] = createSignal<RowSelectionState>({})
  // 列定义按当前 type / hideSelectAll 生成，开关切换后表格需要拿到新的配置。
  const columns = (): ColumnDef<typeof defaultTableFeatures, SelectionPerson>[] => [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'department', header: 'Department' },
    { accessorKey: 'status', header: 'Status' },
  ]
  const table = useTable<typeof defaultTableFeatures, SelectionPerson>(() => ({
    data: selectionData,
    columns: columns(),
    getRowId: (row) => row.id,
    // 选择列由 rowSelection 组直接配置并自动插入；受控 state 与可选行照旧走 TanStack 原生选项。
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
          <Checkbox
            checked={hideSelectAll()}
            onChange={(event) => setHideSelectAll(event.currentTarget.checked)}
          />
          隐藏表头全选
        </label>
      </div>
      <ExampleFrame>
        <Table table={table} />
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">
        Selected: {Object.keys(rowSelection()).join(', ') || 'none'}
        。有行禁选时全选容易误读，<code>hideSelectAll</code> 只保留行内勾选；默认会剪掉不在当前
        data 里的选中 key，跨页保留选中项显式传 <code>preserveSelectedRowKeys: true</code>。
      </p>
    </div>
  )
}
