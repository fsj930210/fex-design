import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/react/primitive/table'
import { createPortal } from 'react-dom'
import { useMemo, useState } from 'react'
import { useSortable } from '@fex-design/react/primitive/sortable'
import { cn } from '@fex-design/utils'
import { ExampleFrame, type TablePerson } from './_table-example-utils'
import { RenderTable } from './_table-render'
import { RowDragOverlay } from './_table-dnd-overlay'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
]

type Board = Record<string, TablePerson[]>
type Sortable = ReturnType<typeof useSortable<Record<string, string[]>>>

const initial: Board = {
  backlog: [
    { id: 'a-1', name: 'Ada', department: 'Engineering', status: 'active', progress: 30 },
    { id: 'a-2', name: 'Grace', department: 'Platform', status: 'active', progress: 50 },
  ],
  done: [{ id: 'd-1', name: 'Alan', department: 'Research', status: 'paused', progress: 80 }],
}

function BoardTable({
  tableId,
  title,
  rows,
  sortable,
}: {
  tableId: string
  title: string
  rows: TablePerson[]
  sortable: Sortable
}) {
  const table = useTable({ data: rows, columns, getRowId: (row) => row.id })
  const containerProps = sortable.getContainerProps(tableId)
  return (
    <section {...containerProps} className={cn('min-w-0 flex-1 rounded-lg border p-3', containerProps.className as string)}>
      <strong className="mb-2 block text-sm">{title}</strong>
      <RenderTable
        table={table}
        getRowProps={(row: any) => {
          const props = sortable.getItemProps(String(row.id), tableId)
          // 行本身不挂 motion style，FLIP 位移只由 <td> 承担，避免 tr + td 嵌套 transform 翻倍。
          return { ...props, style: undefined, className: cn('cursor-grab touch-none', props.className as string) } as never
        }}
        getCellProps={(cell: any) => ({
          ref: (element: HTMLElement | null) => sortable.registerMotionTarget(String(cell.row.id), element),
          style: sortable.getMotionStyle(String(cell.row.id)),
        })}
      />
    </section>
  )
}

/** 跨表行拖拽 = sortable 多容器：把「区域」换成「表」，无需新的拖拽算法。 */
export function CrossTableRowDndExample() {
  const [board, setBoard] = useState<Board>(initial)
  // items 是「已提交顺序」，拖拽中保持不变；previewItems 只用于渲染。
  const ids = useMemo(
    () => Object.fromEntries(
      Object.entries(board).map(([tableId, rows]) => [tableId, rows.map((row) => row.id)]),
    ) as Record<string, string[]>,
    [board],
  )
  const sortable = useSortable<Record<string, string[]>>({
    items: ids,
    onChange: (next) => {
      const byId = new Map(Object.values(board).flat().map((row) => [row.id, row]))
      setBoard(Object.fromEntries(
        Object.entries(next).map(([tableId, tableIds]) => [
          tableId,
          tableIds.map((id) => byId.get(String(id))!).filter(Boolean),
        ]),
      ))
    },
  })

  const allRows = useMemo(() => Object.values(board).flat(), [board])
  const byId = useMemo(() => new Map(allRows.map((row) => [row.id, row])), [allRows])
  const previewBoard = useMemo(
    () => Object.fromEntries(
      Object.entries(sortable.previewItems).map(([tableId, rowIds]) => [
        tableId,
        rowIds.map((id) => byId.get(String(id))!).filter(Boolean),
      ]),
    ) as Board,
    [sortable.previewItems, byId],
  )
  const overlayTable = useTable({ data: allRows, columns, getRowId: (row) => row.id })

  return (
    <div className="w-full min-w-0 space-y-3">
      <ExampleFrame>
        <div className="flex gap-4">
          <BoardTable tableId="backlog" title="待处理" rows={previewBoard.backlog ?? []} sortable={sortable} />
          <BoardTable tableId="done" title="已完成" rows={previewBoard.done ?? []} sortable={sortable} />
        </div>
      </ExampleFrame>
      {sortable.activeId &&
        createPortal(
          <RowDragOverlay
            table={overlayTable}
            rowId={String(sortable.activeId)}
            style={sortable.getOverlayStyle()}
          />,
          document.body,
        )}
      <p className="text-xs text-muted-foreground">
        两个表共享同一个 <code>useSortable</code> 实例，每个表是一个 sortable 容器（containerId = 表名）。
        跨表拖动由 core 的跨容器 splice 移动统一处理：<code>previewItems</code> 在拖拽中实时重排两表，跟随指针的浮层复刻整行；<code>onChange</code> 在松手时一次性提交完整分表顺序。
      </p>
    </div>
  )
}
