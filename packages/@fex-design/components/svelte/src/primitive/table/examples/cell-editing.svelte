<script lang="ts">
  import { defaultTableFeatures, renderComponent, useTable, type ColumnDef } from '@fex-design/svelte/primitive/table'
  import CellEditingCell from './_table-cell-editing-cell.svelte'
  import type { CellEditingState, EditableField, EditorValue } from './_table-editing-state'
  import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

  let rows = $state<TablePerson[]>(people)
  /** 编辑态的响应式盒子：单元格组件读 `state.editing` 自己切换编辑器 / 展示按钮。 */
  const editState: CellEditingState = $state({
    editing: null,
    edit(id, field) {
      editState.editing = { id, field }
    },
    commit(id, field, value) {
      rows = rows.map((row) =>
        row.id === id
          ? { ...row, [field]: field === 'progress' ? Number(value) || 0 : value }
          : row,
      )
      editState.editing = null
    },
    cancel() {
      editState.editing = null
    },
  })

  const headerLabels: Record<EditableField, string> = {
    name: 'Name',
    status: 'Status',
    progress: 'Progress',
  }
  /** 每一列挂一个编辑器；换字段只是换这里的映射。 */
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = (
    ['name', 'status', 'progress'] as const
  ).map((field) => ({
    accessorKey: field,
    header: headerLabels[field],
    cell: ({ row, getValue }) =>
      renderComponent(CellEditingCell, {
        row,
        field,
        value: getValue() as EditorValue,
        state: editState,
      }),
  }))
  const table = useTable({
    get data() {
      return rows
    },
    columns,
    getRowId: (row) => row.id,
  })
</script>

<ExampleFrame>
  <RenderTable {table} />
</ExampleFrame>
