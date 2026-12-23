<script setup lang="ts">
import { ref } from 'vue'
import { Table, useTable } from '@fex-design/vue/ui/table'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'
import { createRowEditingColumns } from './row-editing-parts'

const departmentOptions = [...new Set(people.map((person) => person.department))].map(
  (department) => ({ value: department, label: department }),
)

const statusOptions: { value: TablePerson['status']; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'invited', label: 'Invited' },
]

const statusLabels = new Map(statusOptions.map((option) => [option.value, option.label]))

const rows = ref<TablePerson[]>(people)
const draft = ref<TablePerson | null>(null)

function updateDraft(patch: Partial<TablePerson>) {
  if (draft.value) draft.value = { ...draft.value, ...patch }
}

function saveDraft() {
  const current = draft.value
  if (!current) return
  rows.value = rows.value.map((item) => (item.id === current.id ? current : item))
  draft.value = null
}

function onNameChange(payload: Event | string) {
  const value =
    typeof payload === 'string' ? payload : (payload.target as HTMLInputElement).value
  updateDraft({ name: value })
}

function onDepartmentChange(value: unknown) {
  updateDraft({ department: String(value ?? '') })
}

const columns = createRowEditingColumns({
  getDraft: () => draft.value,
  getDepartmentOptions: () => departmentOptions,
  statusLabels,
  onNameChange,
  onDepartmentChange,
  onStatusChange: (next) => updateDraft({ status: next }),
  saveDraft,
  cancelDraft: () => {
    draft.value = null
  },
  startEdit: (row) => {
    draft.value = { ...row }
  },
})

const table = useTable({
  data: rows,
  columns,
  getRowId: (row) => row.id,
  // 窄容器下 Actions 固定在右侧，编辑按钮始终可见；其余列横向滚动。
  initialState: { columnPinning: { start: [], end: ['actions'] } },
})
</script>

<template>
  <ExampleFrame>
    <Table :table="table" />
  </ExampleFrame>
</template>
