import { ExampleFrame, type TablePerson, virtualData, virtualRowCount } from './_table-example-utils'
import { Button } from '@fex-design/react/primitive/button'
import { useRef } from 'react'
import {
  defaultTableFeatures,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  TableVirtualBody,
  useTable,
  type ColumnDef,
  type TableVirtualBodyHandle,
} from '@fex-design/react/primitive/table'
import { TableColGroup } from './_table-col-group'

export function VirtualExample() {
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: 'Name', size: 240 },
    { accessorKey: 'department', header: 'Department', size: 200 },
    { accessorKey: 'status', header: 'Status', size: 160 },
    { accessorKey: 'progress', header: 'Progress', size: 160 },
  ]
  const table = useTable({
    data: virtualData,
    columns,
    getRowId: (row) => row.id,
  })
  const virtualBody = useRef<TableVirtualBodyHandle>(null)
  const leafColumns = getTableOrderedLeafColumns(table)
  const headerGroups = table.getHeaderGroups()
  const tableRows = table.getRowModel().rows
  return (
    <div className="w-full min-w-0 space-y-3">
      <Button
        variant="outlined"
        onClick={() => virtualBody.current?.scrollToIndex(500, { align: 'start' })}
      >
        滚到第 500 行
      </Button>
      <ExampleFrame>
        {/* 还是一个 <table>：表头在外层照常渲染并吸顶，只有表体换成虚拟化行。 */}
        <TableRoot scroll={{ y: 320 }}>
          <TableColGroup columns={leafColumns} />
          <TableHeader>
            {headerGroups.map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} colSpan={header.colSpan}>
                    {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableVirtualBody
            ref={virtualBody}
            items={tableRows}
            columnCount={leafColumns.length}
            getItemKey={(_, row) => row.id}
          >
            {(row) => (
              <TableRow key={row.id}>
                {getTableVisibleCells(table, row).map((cell: any) => (
                  <TableCell key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            )}
          </TableVirtualBody>
        </TableRoot>
      </ExampleFrame>
      <p className="text-xs text-muted-foreground">
        {virtualRowCount} 行数据，DOM 里只有可视区间的行：`TableVirtualBody` 用 TanStack Virtual
        算出可视区间，未渲染的行由上下两条占位行撑出高度，列宽、表头吸附、pinned
        单元格都还是原生表格布局。定位某一行要用 `ref.scrollToIndex`（虚拟化接管可视区间，直接改
        `scrollTop` 会被下一帧纠正）。
      </p>
    </div>
  )
}
