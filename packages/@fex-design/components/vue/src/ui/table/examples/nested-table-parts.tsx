/// <reference types="vue/jsx" />
import { computed, defineComponent, type PropType } from 'vue'
import { Table, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/vue/ui/table'
import type { GroupPerson, TablePerson } from './_table-example-utils'

export const EXPAND_COLUMN_ID = '__expand__'

const childColumns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  {
    accessorKey: 'progress',
    header: 'Progress',
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

const ChildTable = defineComponent({
  name: 'NestedChildTable',
  props: {
    rows: { type: Array as PropType<TablePerson[]>, required: true },
  },
  setup(props) {
    const table = useTable({
      data: computed(() => props.rows),
      columns: childColumns,
      getRowId: (row: TablePerson) => row.id,
    })
    return () => <Table table={table} scroll={{ x: 520 }} />
  },
})

const NestedGroupCell = defineComponent({
  name: 'NestedGroupCell',
  props: {
    name: { type: String, required: true },
    open: { type: Boolean, required: true },
    rows: { type: Array as PropType<TablePerson[]>, required: true },
  },
  setup(props) {
    return () => (
      <div>
        {props.name}
        {props.open && props.rows.length ? (
          <div class="mt-3 p-2">
            <ChildTable rows={props.rows} />
          </div>
        ) : null}
      </div>
    )
  },
})

/** 父表列定义抽到 TSX：单元格用 JSX 组件表达，Vue SFC 只负责组合表格。 */
export function createNestedTableColumns(): ColumnDef<typeof defaultTableFeatures, GroupPerson>[] {
  return [
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => {
        const group = row.original
        return (
          <NestedGroupCell
            name={group.name}
            open={row.getIsExpanded()}
            rows={group.children ?? []}
          />
        )
      },
    },
    { accessorKey: 'department', header: 'Department' },
    { accessorKey: 'status', header: 'Status' },
    {
      accessorKey: 'progress',
      header: 'Progress',
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ]
}
