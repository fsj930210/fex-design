import { Table, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/react/ui/table'
import { useState } from 'react'
import { Button } from '@fex-design/react/ui/button'
import { Input } from '@fex-design/react/ui/input'
import { Select } from '@fex-design/react/ui/select'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'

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
function StatusSegments({
  value,
  onChange,
}: {
  value: TablePerson['status']
  onChange: (next: TablePerson['status']) => void
}) {
  return (
    <div role="group" aria-label="Edit status" className="inline-flex gap-1">
      {statusOptions.map((option) => (
        <Button
          key={option.value}
          variant={option.value === value ? 'solid' : 'outlined'}
          className="h-7 px-2 text-xs"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}

export function RowEditingExample() {
  const [rows, setRows] = useState(people)
  const [draft, setDraft] = useState<TablePerson | null>(null)
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row, getValue }) =>
        draft?.id === row.id ? (
          <Input
            value={draft.name}
            aria-label="Edit name"
            onChange={(event) => setDraft({ ...draft, name: event.currentTarget.value })}
          />
        ) : (
          String(getValue() ?? '')
        ),
    },
    {
      accessorKey: 'department',
      header: 'Department',
      cell: ({ row, getValue }) =>
        draft?.id === row.id ? (
          <Select
            className="w-full"
            options={departmentOptions}
            value={draft.department}
            onChange={(value) => setDraft({ ...draft, department: String(value ?? '') })}
          />
        ) : (
          String(getValue() ?? '')
        ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      // 编辑态分段控件实测 172px + 左右内边距 24px，198 刚好放下又不浪费。
      size: 198,
      cell: ({ row, getValue }) =>
        draft?.id === row.id ? (
          <StatusSegments
            value={draft.status}
            onChange={(next) => setDraft({ ...draft, status: next })}
          />
        ) : (
          (statusLabels.get(getValue() as TablePerson['status']) ?? '')
        ),
    },
    {
      id: 'actions',
      header: 'Actions',
      // Save(51) + Cancel(64) + gap(4) + 左右内边距 24px = 143px。
      size: 145,
      cell: ({ row }) =>
        draft?.id === row.id ? (
          <span className="inline-flex gap-1">
            <Button
              onClick={() => {
                setRows((current) => current.map((item) => (item.id === draft.id ? draft : item)))
                setDraft(null)
              }}
            >
              Save
            </Button>
            <Button variant="outlined" onClick={() => setDraft(null)}>
              Cancel
            </Button>
          </span>
        ) : (
          <Button variant="outlined" onClick={() => setDraft({ ...row.original })}>
            Edit row
          </Button>
        ),
    },
  ]
  const table = useTable({
    data: rows,
    columns,
    getRowId: (row) => row.id,
    // 窄容器下 Actions 固定在右侧，编辑按钮始终可见；其余列横向滚动。
    initialState: { columnPinning: { start: [], end: ['actions'] } },
  })
  return (
    <ExampleFrame>
      <Table table={table} />
    </ExampleFrame>
  )
}
