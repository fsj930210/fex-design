/// <reference types="vue/jsx" />
import { Button } from '@fex-design/vue/ui/button'
import { Input } from '@fex-design/vue/ui/input'
import { Select } from '@fex-design/vue/ui/select'
import { defaultTableFeatures, type ColumnDef } from '@fex-design/vue/ui/table'
import type { TablePerson } from './_table-example-utils'
import StatusSegments from './_status-segments.vue'

type EditingContext = {
  getDraft: () => TablePerson | null
  getDepartmentOptions: () => { value: string; label: string }[]
  statusLabels: Map<TablePerson['status'], string>
  onNameChange: (payload: Event | string) => void
  onDepartmentChange: (value: unknown) => void
  onStatusChange: (value: TablePerson['status']) => void
  saveDraft: () => void
  cancelDraft: () => void
  startEdit: (row: TablePerson) => void
}

/**
 * 行编辑示例的列定义：编辑态的输入控件与操作按钮都用 JSX 表达。
 * draft 状态与回调由 SFC 通过 ctx 传入，列定义保持无状态。
 */
export function createRowEditingColumns(ctx: EditingContext): ColumnDef<
  typeof defaultTableFeatures,
  TablePerson
>[] {
  return [
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row, getValue }) => {
        const draft = ctx.getDraft()
        return draft?.id === row.id ? (
          <Input
            value={draft.name}
            autofocus={true}
            aria-label="Edit name"
            onChange={ctx.onNameChange}
            onVnodeMounted={(vnode: any) => vnode.component?.exposed?.focus?.()}
          />
        ) : (
          String(getValue() ?? '')
        )
      },
    },
    {
      accessorKey: 'department',
      header: 'Department',
      cell: ({ row, getValue }) => {
        const draft = ctx.getDraft()
        return draft?.id === row.id ? (
          <Select
            class="w-full"
            options={ctx.getDepartmentOptions()}
            value={draft.department}
            onChange={ctx.onDepartmentChange}
          />
        ) : (
          String(getValue() ?? '')
        )
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      // 编辑态分段控件实测 172px + 左右内边距 24px，198 刚好放下又不浪费。
      size: 198,
      cell: ({ row, getValue }) => {
        const draft = ctx.getDraft()
        return draft?.id === row.id ? (
          <StatusSegments value={draft.status} onChange={ctx.onStatusChange} />
        ) : (
          ctx.statusLabels.get(getValue() as TablePerson['status']) ?? ''
        )
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      // Save(51) + Cancel(64) + gap(4) + 左右内边距 24px = 143px。
      size: 145,
      cell: ({ row }) => {
        const draft = ctx.getDraft()
        return draft?.id === row.id ? (
          <span class="inline-flex gap-1">
            <Button onClick={ctx.saveDraft}>Save</Button>
            <Button variant="outlined" onClick={ctx.cancelDraft}>
              Cancel
            </Button>
          </span>
        ) : (
          <Button variant="outlined" onClick={() => ctx.startEdit(row.original)}>
            Edit row
          </Button>
        )
      },
    },
  ]
}
