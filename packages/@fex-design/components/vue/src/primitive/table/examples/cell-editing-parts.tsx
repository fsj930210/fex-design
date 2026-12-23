/// <reference types="vue/jsx" />
import type { Component } from 'vue'
import { Button } from '@fex-design/vue/primitive/button'
import { defaultTableFeatures, type ColumnDef } from '@fex-design/vue/primitive/table'
import type { TablePerson } from './_table-example-utils'

type EditableField = 'name' | 'status' | 'progress'
type EditorValue = TablePerson[EditableField]

const statusLabels: Record<TablePerson['status'], string> = {
  active: 'Active',
  paused: 'Paused',
  invited: 'Invited',
}

const headerLabels: Record<EditableField, string> = {
  name: 'Name',
  status: 'Status',
  progress: 'Progress',
}

function formatValue(field: EditableField, value: EditorValue) {
  if (field === 'progress') return `${String(value ?? '')}%`
  if (field === 'status') return statusLabels[value as TablePerson['status']] ?? String(value ?? '')
  return String(value ?? '')
}

type EditingState = { id: string; field: EditableField } | null

/**
 * 单元格编辑示例的列定义：编辑器与按钮都用 JSX 表达。
 * 编辑状态与提交回调由 SFC 通过参数传入，保持列定义在 TSX、状态在 SFC。
 */
export function createCellEditingColumns(
  editors: Record<EditableField, Component>,
  getEditing: () => EditingState,
  commit: (id: string, field: EditableField, value: EditorValue) => void,
  setEditing: (next: EditingState) => void,
): ColumnDef<typeof defaultTableFeatures, TablePerson>[] {
  return (['name', 'status', 'progress'] as const).map((field) => {
    const Editor = editors[field]
    return {
      accessorKey: field,
      header: headerLabels[field],
      cell: ({ row, getValue }) => {
        const value = getValue() as EditorValue
        const editing = getEditing()
        return editing?.id === row.id && editing.field === field ? (
          <Editor
            value={value}
            commit={(next: EditorValue) => commit(row.id, field, next)}
            cancel={() => setEditing(null)}
          />
        ) : (
          <Button
            variant="text"
            class="h-auto px-0 text-inherit"
            onClick={() => setEditing({ id: row.id, field })}
            v-slots={{ default: () => formatValue(field, value) }}
          />
        )
      },
    }
  }) as unknown as ColumnDef<typeof defaultTableFeatures, TablePerson>[]
}

export type { EditableField, EditorValue }
