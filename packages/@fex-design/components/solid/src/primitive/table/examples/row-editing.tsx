import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/solid/primitive/table'
import { For, Show, createSignal } from 'solid-js'
import { Button } from '@fex-design/solid/primitive/button'
import { InputControl, InputRoot } from '@fex-design/solid/primitive/input'
import { SelectContent, SelectRoot, SelectTrigger } from '@fex-design/solid/primitive/select'
import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

const departmentOptions = [...new Set(people.map((person) => person.department))].map(
  (department) => ({ value: department, label: department }),
)

const statusOptions: { value: TablePerson['status']; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'invited', label: 'Invited' },
]

const statusLabels = new Map(statusOptions.map((option) => [option.value, option.label]))

/** 自定义编辑器：三个按钮组成的分段控件，点一下直接改整行草稿。 */
function StatusSegments(props: {
  value: TablePerson['status']
  onChange: (next: TablePerson['status']) => void
}) {
  return (
    <div role="group" aria-label="Edit status" class="inline-flex gap-1">
      <For each={statusOptions}>
        {(option) => (
          <Button
            variant={option.value === props.value ? 'solid' : 'outlined'}
            class="h-7 px-2 text-xs"
            aria-pressed={option.value === props.value}
            onClick={() => props.onChange(option.value)}
          >
            {option.label}
          </Button>
        )}
      </For>
    </div>
  )
}

export function RowEditingExample() {
  const [rows, setRows] = createSignal(people)
  const [draft, setDraft] = createSignal<TablePerson | null>(null)
  // cell 渲染函数里直接读 signal 不参与追踪；编辑态分支统一放进 Show，由它的 when 读取 draft()。
  const editDraft = (id: string) => {
    const current = draft()
    return current?.id === id ? current : null
  }
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row, getValue }) => (
        <Show when={editDraft(row.id)} fallback={String(getValue() ?? '')}>
          {(current) => (
            <InputRoot
              value={current().name}
              onChange={(value) =>
                setDraft((prev) => (prev ? { ...prev, name: value } : prev))
              }
            >
              <InputControl aria-label="Edit name" />
            </InputRoot>
          )}
        </Show>
      ),
    },
    {
      accessorKey: 'department',
      header: 'Department',
      cell: ({ row, getValue }) => (
        <Show when={editDraft(row.id)} fallback={String(getValue() ?? '')}>
          {(current) => (
            <SelectRoot
              options={departmentOptions}
              value={current().department}
              onChange={(value) =>
                setDraft((prev) => (prev ? { ...prev, department: String(value ?? '') } : prev))
              }
            >
              <SelectTrigger class="w-full" aria-label="Edit department" />
              <SelectContent />
            </SelectRoot>
          )}
        </Show>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      // 编辑态分段控件实测 172px + 左右内边距 24px，198 刚好放下又不浪费。
      size: 198,
      cell: ({ row, getValue }) => (
        <Show
          when={editDraft(row.id)}
          fallback={statusLabels.get(getValue() as TablePerson['status']) ?? ''}
        >
          {(current) => (
            <StatusSegments
              value={current().status}
              onChange={(next) => setDraft((prev) => (prev ? { ...prev, status: next } : prev))}
            />
          )}
        </Show>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      // Save(51) + Cancel(64) + gap(4) + 左右内边距 24px = 143px。
      size: 145,
      cell: ({ row }) => (
        <Show
          when={editDraft(row.id)}
          fallback={
            <Button variant="outlined" onClick={() => setDraft({ ...row.original })}>
              Edit row
            </Button>
          }
        >
          <span class="inline-flex gap-1">
            <Button
              onClick={() => {
                const current = draft()
                if (!current) return
                setRows((items) =>
                  items.map((item) => (item.id === current.id ? current : item)),
                )
                setDraft(null)
              }}
            >
              Save
            </Button>
            <Button variant="outlined" onClick={() => setDraft(null)}>
              Cancel
            </Button>
          </span>
        </Show>
      ),
    },
  ]
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: rows(),
    columns,
    getRowId: (row) => row.id,
    // 窄容器下 Actions 固定在右侧，编辑按钮始终可见；其余列横向滚动。
    initialState: { columnPinning: { start: [], end: ['actions'] } },
  }))
  return (
    <ExampleFrame>
      <RenderTable table={table} />
    </ExampleFrame>
  )
}
