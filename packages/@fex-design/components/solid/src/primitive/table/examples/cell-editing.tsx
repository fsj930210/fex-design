import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/solid/primitive/table'
import { Show, createSignal, onMount, type JSX } from 'solid-js'
import { Button } from '@fex-design/solid/primitive/button'
import { InputControl, InputRoot } from '@fex-design/solid/primitive/input'
import { SelectContent, SelectRoot, SelectTrigger } from '@fex-design/solid/primitive/select'
import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

type EditableField = 'name' | 'status' | 'progress'
type EditorValue = TablePerson[EditableField]

/** 单元格编辑器的统一契约：拿到当前值，自己决定什么时候 commit、什么时候 cancel。 */
type EditorProps = {
  value: EditorValue
  commit: (next: EditorValue) => void
  cancel: () => void
}

const statusLabels: Record<TablePerson['status'], string> = {
  active: 'Active',
  paused: 'Paused',
  invited: 'Invited',
}

const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({ value, label }))

/** 输入框编辑器：回车或失焦提交，Esc 放弃。 */
function NameEditor(props: EditorProps) {
  let input!: HTMLInputElement
  onMount(() => input?.focus())
  return (
    <InputRoot defaultValue={String(props.value ?? '')}>
      <InputControl
        ref={(element) => {
          input = element
        }}
        aria-label="Edit name"
        onBlur={(event) => props.commit(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
          if (event.key === 'Escape') props.cancel()
        }}
      />
    </InputRoot>
  )
}

/** 下拉编辑器：选中即提交；下拉关掉却没选，按放弃处理。 */
function StatusEditor(props: EditorProps) {
  return (
    <SelectRoot
      options={statusOptions}
      value={String(props.value ?? '')}
      // 进入编辑就直接展开下拉，省一次点击。
      defaultOpen
      onChange={(next) => props.commit(String(next ?? ''))}
      // 选中会先 commit 再关闭，这里拿到的关闭只剩"没选就关了"，按放弃处理。
      onOpenChange={(open) => {
        if (!open) props.cancel()
      }}
    >
      <SelectTrigger class="w-full" aria-label="Edit status" />
      <SelectContent />
    </SelectRoot>
  )
}

/** 自定义编辑器：不是输入框也能编辑。任何组件接上 value / commit / cancel 就是一个单元格编辑器。 */
function ProgressEditor(props: EditorProps) {
  const [draft, setDraft] = createSignal(Number(props.value) || 0)
  const step = (delta: number) =>
    setDraft((current) => Math.min(100, Math.max(0, current + delta)))
  return (
    <div
      role="group"
      aria-label="Edit progress"
      class="inline-flex items-center gap-1"
      onBlur={(event) => {
        // 焦点还在组内（从一个按钮跳到另一个）不算离开。
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) props.commit(draft())
      }}
      onKeyDown={(event) => {
        // Enter 交给分组里的按钮自己触发，不在这里统一提交（否则会提交加/减之前的旧值）。
        if (event.key === 'Escape') props.cancel()
      }}
    >
      <Button
        variant="outlined"
        class="h-6 w-6 px-0"
        aria-label="Decrease progress"
        onClick={() => step(-5)}
      >
        −
      </Button>
      <span class="w-10 text-center tabular-nums">{draft()}%</span>
      <Button
        variant="outlined"
        class="h-6 w-6 px-0"
        aria-label="Increase progress"
        onClick={() => step(5)}
      >
        +
      </Button>
    </div>
  )
}

/** 每一列挂一个编辑器；换字段只是换这里的映射。 */
const editors: Record<EditableField, (props: EditorProps) => JSX.Element> = {
  name: NameEditor,
  status: StatusEditor,
  progress: ProgressEditor,
}

const headerLabels: Record<EditableField, string> = {
  name: 'Name',
  status: 'Status',
  progress: 'Progress',
}

const formatValue = (field: EditableField, value: EditorValue) => {
  if (field === 'progress') return `${String(value ?? '')}%`
  if (field === 'status') return statusLabels[value as TablePerson['status']] ?? String(value ?? '')
  return String(value ?? '')
}

export function CellEditingExample() {
  const [rows, setRows] = createSignal(people)
  const [editing, setEditing] = createSignal<{ id: string; field: EditableField } | null>(null)
  const commit = (id: string, field: EditableField, value: EditorValue) => {
    setRows((current) =>
      current.map((row) =>
        row.id === id
          ? { ...row, [field]: field === 'progress' ? Number(value) || 0 : value }
          : row,
      ),
    )
    setEditing(null)
  }
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = (
    ['name', 'status', 'progress'] as const
  ).map((field) => {
    const Editor = editors[field]
    return {
      accessorKey: field,
      header: headerLabels[field],
      cell: ({ row, getValue }) => {
        const value = getValue() as EditorValue
        // 单元格渲染函数在 createComponent 里执行，body 里的 signal 读取不参与追踪；
        // 编辑态分支放进 Show，由它的 when 记忆读取 editing()。
        return (
          <Show
            when={editing()?.id === row.id && editing()?.field === field}
            fallback={
              <Button
                variant="text"
                class="h-auto px-0 text-inherit"
                onClick={() => setEditing({ id: row.id, field })}
              >
                {formatValue(field, value)}
              </Button>
            }
          >
            <Editor
              value={value}
              commit={(next) => commit(row.id, field, next)}
              cancel={() => setEditing(null)}
            />
          </Show>
        )
      },
    }
  })
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: rows(),
    columns,
    getRowId: (row) => row.id,
  }))
  return (
    <ExampleFrame>
      <RenderTable table={table} />
    </ExampleFrame>
  )
}
