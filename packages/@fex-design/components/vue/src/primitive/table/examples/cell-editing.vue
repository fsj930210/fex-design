<script setup lang="ts">
import { ref, type Component } from 'vue'
import { useTable } from '@fex-design/vue/primitive/table'
import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'
import NameEditor from './_name-editor.vue'
import ProgressEditor from './_progress-editor.vue'
import StatusEditor from './_status-editor.vue'
import {
  createCellEditingColumns,
  type EditableField,
  type EditorValue,
} from './cell-editing-parts'

type Editing = { id: string; field: EditableField } | null

/** 每一列挂一个编辑器；换字段只是换这里的映射。 */
const editors: Record<EditableField, Component> = {
  name: NameEditor,
  status: StatusEditor,
  progress: ProgressEditor,
}

const rows = ref<TablePerson[]>(people)
const editing = ref<Editing>(null)

const commit = (id: string, field: EditableField, value: EditorValue) => {
  rows.value = rows.value.map((row) =>
    row.id === id
      ? ({ ...row, [field]: field === 'progress' ? Number(value) || 0 : value } as TablePerson)
      : row,
  )
  editing.value = null
}

const columns = createCellEditingColumns(
  editors,
  () => editing.value,
  commit,
  (next) => {
    editing.value = next
  },
)

const table = useTable({ data: rows, columns, getRowId: (row) => row.id })
</script>

<template>
  <ExampleFrame>
    <RenderTable :table="table" />
  </ExampleFrame>
</template>
