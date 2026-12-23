import { ExampleFrame, nestedData, type GroupPerson } from './_table-example-utils'
import { TableColGroup } from './_table-col-group'
import {
  defaultTableFeatures,
  getTableOrderedLeafColumns,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  getTableVisibleCells,
  useTable,
  type ColumnDef,
} from '@fex-design/solid/primitive/table'
import { For, Show } from 'solid-js'

const EXPAND_COLUMN_ID = '__expand__'

const columns: ColumnDef<typeof defaultTableFeatures, GroupPerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  {
    accessorKey: 'progress',
    header: 'Progress',
    cell: ({ getValue }: any) => `${getValue<number>()}%`,
  },
]

export function NestedTableExample() {
  const table = useTable<typeof defaultTableFeatures, GroupPerson>(() => ({
    data: nestedData,
    columns,
    getSubRows: (row) => row.children,
    getRowId: (row) => row.id,
    // 展开列由 useTable 自动插入到最前（沿用 __expand__ id）；展开状态本地计算。
    expanded: { id: EXPAND_COLUMN_ID },
    initialState: { expanded: { 'g-01': true } },
  }))
  const FlexRender = table.FlexRender
  const rows = () => table.getRowModel().rows.filter((row) => row.depth === 0)
  const leafColumns = () => getTableOrderedLeafColumns(table)
  return (
    <ExampleFrame>
      <TableRoot>
        <TableColGroup columns={leafColumns()} />
        <TableHeader>
          <For each={table.getHeaderGroups()}>
            {(group) => (
              <TableRow>
                <For each={group.headers}>
                  {(header) => (
                    <TableHead colSpan={header.colSpan}>
                      {header.isPlaceholder ? null : <FlexRender header={header} />}
                    </TableHead>
                  )}
                </For>
              </TableRow>
            )}
          </For>
        </TableHeader>
        <TableBody>
          <For each={rows()}>
            {(row) => (
              <TableRow>
                <For each={getTableVisibleCells(table as any, row)}>
                  {(cell: any) => {
                    const expanded = row.getIsExpanded() && row.subRows.length > 0
                    if (cell.column.id === EXPAND_COLUMN_ID) {
                      return (
                        <TableCell style={{ 'vertical-align': 'top' }}>
                          <FlexRender cell={cell} />
                        </TableCell>
                      )
                    }
                    if (expanded && cell.column.id !== 'name') return null
                    return (
                      <TableCell colSpan={expanded ? columns.length : undefined}>
                        <FlexRender cell={cell} />
                        <Show when={expanded && cell.column.id === 'name'}>
                          <div class="mt-3 p-2">
                            <TableRoot scroll={{ x: 520 }}>
                              <TableColGroup columns={leafColumns().slice(1)} />
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Name</TableHead>
                                  <TableHead>Department</TableHead>
                                  <TableHead>Status</TableHead>
                                  <TableHead>Progress</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                <For each={row.subRows}>
                                  {(subRow) => (
                                    <TableRow>
                                      <For each={getTableVisibleCells(table as any, subRow).slice(1)}>
                                        {(subCell: any) => (
                                          <TableCell>
                                            <FlexRender cell={subCell} />
                                          </TableCell>
                                        )}
                                      </For>
                                    </TableRow>
                                  )}
                                </For>
                              </TableBody>
                            </TableRoot>
                          </div>
                        </Show>
                      </TableCell>
                    )
                  }}
                </For>
              </TableRow>
            )}
          </For>
        </TableBody>
      </TableRoot>
    </ExampleFrame>
  )
}
