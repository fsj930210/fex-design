import { ExampleFrame, type TablePerson, nestedData, type GroupPerson } from './_table-example-utils'
import { Table, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/solid/ui/table'
import { Show } from 'solid-js'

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

function ChildTable(props: { children: TablePerson[] }) {
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: props.children,
    columns: childColumns,
    getRowId: (row) => row.id,
  }))
  return <Table table={table} scroll={{ x: 520 }} />
}

const EXPAND_COLUMN_ID = '__expand__'

const parentColumns: ColumnDef<typeof defaultTableFeatures, GroupPerson>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    cell: ({ row }) => {
      const group = row.original
      return (
        <div>
          {group.name}
          <Show when={row.getIsExpanded() && Boolean(group.children?.length)}>
            <div class="mt-3 p-2">
              <ChildTable children={group.children!} />
            </div>
          </Show>
        </div>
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

export function NestedTableExample() {
  const table = useTable<typeof defaultTableFeatures, GroupPerson>({
    data: nestedData,
    columns: parentColumns,
    getSubRows: (row) => row.children,
    getRowId: (row) => row.id,
    // 展开列由 useTable 自动插入到最前（沿用 __expand__ id 供 onCell 定位）；展开状态本地计算，子行不参与渲染（内容嵌在 name cell）。
    expanded: { id: EXPAND_COLUMN_ID },
    initialState: { expanded: { 'g-01': true } },
  })
  return (
    <ExampleFrame>
      <Table
        table={table}
        scroll={{ x: 620 }}
        // 子行由 TanStack 展开模型产生，但内容嵌在父行的 name cell 中，隐藏这些占位行。
        onRow={(row) => (row.depth > 0 ? { hidden: true } : undefined)}
        onCell={(cell) => {
          // 展开列的按钮单元格与内嵌子表格的高单元格同行，靠顶部对齐按钮，避免按钮垂直居中。
          if (cell.column.id === EXPAND_COLUMN_ID) return { style: { verticalAlign: 'top' } }
          const group = cell.row.original
          if (!cell.row.getIsExpanded() || !group.children?.length) return undefined
          return cell.column.id === 'name'
            ? { colSpan: parentColumns.length }
            : { hidden: true }
        }}
      />
    </ExampleFrame>
  )
}
