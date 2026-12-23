<script lang="ts">
  import { defaultTableFeatures, renderComponent, useTable, type ColumnDef } from '@fex-design/svelte/primitive/table'
  import RowEditingCell from './_table-row-editing-cell.svelte'
  import type { RowEditingState } from './_table-editing-state'
  import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

  let rows = $state<TablePerson[]>(people)
  /** 整行草稿放在响应式盒子里，各单元格组件读 `state.draft` 自己切换编辑 / 展示。 */
  const editState: RowEditingState = $state({
    draft: null,
    edit(row) {
      editState.draft = { ...row }
    },
    update(next) {
      editState.draft = next
    },
    save() {
      const draft = editState.draft
      if (!draft) return
      rows = rows.map((item) => (item.id === draft.id ? draft : item))
      editState.draft = null
    },
    cancel() {
      editState.draft = null
    },
  })

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row, getValue }) =>
        renderComponent(RowEditingCell, {
          field: 'name',
          row,
          value: getValue(),
          state: editState,
        }),
    },
    {
      accessorKey: 'department',
      header: 'Department',
      cell: ({ row, getValue }) =>
        renderComponent(RowEditingCell, {
          field: 'department',
          row,
          value: getValue(),
          state: editState,
        }),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      // 编辑态分段控件实测 172px + 左右内边距 24px，198 刚好放下又不浪费。
      size: 198,
      cell: ({ row, getValue }) =>
        renderComponent(RowEditingCell, {
          field: 'status',
          row,
          value: getValue(),
          state: editState,
        }),
    },
    {
      id: 'actions',
      header: 'Actions',
      // Save(51) + Cancel(64) + gap(4) + 左右内边距 24px = 143px。
      size: 145,
      cell: ({ row }) =>
        renderComponent(RowEditingCell, {
          field: 'actions',
          row,
          value: undefined,
          state: editState,
        }),
    },
  ]
  const table = useTable({
    get data() {
      return rows
    },
    columns,
    getRowId: (row) => row.id,
    // 窄容器下 Actions 固定在右侧，编辑按钮始终可见；其余列横向滚动。
    initialState: { columnPinning: { start: [], end: ['actions'] } },
  })
</script>

<ExampleFrame>
  <RenderTable {table} />
</ExampleFrame>
