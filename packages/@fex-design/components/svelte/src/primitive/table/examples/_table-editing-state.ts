import type { TablePerson } from './_table-example-utils'

/** 单元格编辑：编辑中的单元格（行 id + 字段）与提交/取消入口。 */
export type EditableField = 'name' | 'status' | 'progress'
export type EditorValue = TablePerson[EditableField]

export interface CellEditingState {
  editing: { id: string; field: EditableField } | null
  edit: (id: string, field: EditableField) => void
  commit: (id: string, field: EditableField, value: EditorValue) => void
  cancel: () => void
}

/** 行编辑：整行草稿与保存/取消入口。 */
export interface RowEditingState {
  draft: TablePerson | null
  edit: (row: TablePerson) => void
  update: (next: TablePerson) => void
  save: () => void
  cancel: () => void
}

export const statusLabels: Record<TablePerson['status'], string> = {
  active: 'Active',
  paused: 'Paused',
  invited: 'Invited',
}

export const formatEditorValue = (field: EditableField, value: EditorValue) => {
  if (field === 'progress') return `${String(value ?? '')}%`
  if (field === 'status') return statusLabels[value as TablePerson['status']] ?? String(value ?? '')
  return String(value ?? '')
}
