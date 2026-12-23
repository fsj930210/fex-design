import { ExampleFrame, filterData, type TablePerson } from './_table-example-utils'
import {
  defaultTableFeatures,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  useTable,
  type ColumnDef,
} from '@fex-design/solid/primitive/table'
import { For } from 'solid-js'
import { TableColGroup } from './_table-col-group'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  {
    accessorKey: 'progress',
    header: 'Progress',
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

/** 单元格选区：点击/拖拽接线 feature 的 handler，高亮跟着选择走。 */
export function CellSelectionExample() {
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: filterData,
    columns,
    getRowId: (row) => row.id,
    // initialState 给一块初始选区，点击/拖拽后由 feature 的 atom 接管。
    initialState: {
      cellSelection: [
        {
          anchorColumnId: 'department',
          anchorRowId: 'f-02',
          focusColumnId: 'status',
          focusRowId: 'f-03',
        },
      ],
    },
  }))
  const FlexRender = table.FlexRender
  const leafColumns = () => getTableOrderedLeafColumns(table as any)
  const headerGroups = () => table.getHeaderGroups()
  return (
    <div class="w-full min-w-0 space-y-3">
      <ExampleFrame>
        <TableRoot>
          <TableColGroup columns={leafColumns()} />
          <TableHeader>
            <For each={headerGroups()}>
              {(headerGroup) => (
                <TableRow>
                  <For each={headerGroup.headers}>
                    {(header) => (
                      <TableHead>
                        {header.isPlaceholder ? null : <FlexRender header={header} />}
                      </TableHead>
                    )}
                  </For>
                </TableRow>
              )}
            </For>
          </TableHeader>
          <TableBody>
            <For each={table.getRowModel().rows}>
              {(row) => (
                <TableRow>
                  <For each={getTableVisibleCells(table as any, row)}>
                    {(cell: any) => (
                      <TableCell
                        data-selected={cell.getIsSelected?.() ? '' : undefined}
                        class="data-[selected]:bg-primary/25 data-[selected]:ring-1 data-[selected]:ring-inset data-[selected]:ring-primary/50"
                        onMouseDown={cell.getSelectionStartHandler?.()}
                        onMouseEnter={cell.getSelectionExtendHandler?.()}
                      >
                        <FlexRender cell={cell} />
                      </TableCell>
                    )}
                  </For>
                </TableRow>
              )}
            </For>
          </TableBody>
        </TableRoot>
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">
        点击单元格选中，按住拖动框选，Shift 扩选、Ctrl/Cmd 加选。<code>cellSelectionFeature</code> 提供
        <code> cell.getIsSelected()</code> 与 <code>table.getSelectedCellRangesData()</code>，选择状态由 feature 管理，按需读取。
      </p>
    </div>
  )
}
