import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/solid/primitive/table'
import { useSortable } from '@fex-design/solid/primitive/sortable'
import { cn } from '@fex-design/utils'
import { createMemo, createSignal, Show } from 'solid-js'
import { Portal } from 'solid-js/web'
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

function BoardTable(props: {
  tableId: string
  title: string
  rows: TablePerson[]
  sortable: Sortable
}) {
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: props.rows,
    columns,
    getRowId: (row) => row.id,
  }))
  const containerProps = props.sortable.getContainerProps(props.tableId) as Record<string, any>
  return (
    <section
      {...containerProps}
      class={cn(
        'min-w-0 flex-1 rounded-lg border p-3',
        containerProps.className as string,
      )}
    >
      <strong class="mb-2 block text-sm">{props.title}</strong>
      <RenderTable
        table={table}
        getRowProps={(row: any) => {
          const itemProps = props.sortable.getItemProps(
            String(row.id),
            props.tableId,
          ) as Record<string, any>
          return {
            ...itemProps,
            class: cn('cursor-grab touch-none', itemProps.class as string),
          }
        }}
        getCellProps={(cell: any) => ({
          ref: (element: HTMLElement | null) =>
            props.sortable.registerMotionTarget(String(cell.row.id), element),
          style: props.sortable.getMotionStyle(String(cell.row.id)),
        })}
      />
    </section>
  )
}

/** 跨表行拖拽 = sortable 多容器：把「区域」换成「表」，无需新的拖拽算法。 */
export function CrossTableRowDndExample() {
  const [board, setBoard] = createSignal<Board>(initial)
  // items 是「已提交顺序」，拖拽中保持不变；previewItems 只用于渲染。
  const ids = createMemo(
    () => Object.fromEntries(
      Object.entries(board()).map(([tableId, rows]) => [tableId, rows.map((row) => row.id)]),
    ) as Record<string, string[]>,
  )
  const sortable = useSortable<Record<string, string[]>>(() => ({
    items: ids(),
    onChange: (next) => {
      const currentBoard = board()
      const byId = new Map(Object.values(currentBoard).flat().map((row) => [row.id, row]))
      setBoard(Object.fromEntries(
        Object.entries(next).map(([tableId, tableIds]) => [
          tableId,
          tableIds.map((id) => byId.get(String(id))!).filter(Boolean),
        ]),
      ))
    },
  }))

  const allRows = createMemo(() => Object.values(board()).flat())
  const byId = createMemo(() => new Map(allRows().map((row) => [row.id, row])))
  const previewBoard = createMemo<Board>(() =>
    Object.fromEntries(
      Object.entries(sortable.previewItems()).map(([tableId, rowIds]) => [
        tableId,
        rowIds.map((id) => byId().get(String(id))!).filter(Boolean),
      ]),
    ) as Board,
  )
  const overlayTable = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: allRows(),
    columns,
    getRowId: (row) => row.id,
  }))

  return (
    <div class="w-full min-w-0 space-y-3">
      <ExampleFrame>
        <div class="flex gap-4">
          <BoardTable tableId="backlog" title="待处理" rows={previewBoard().backlog ?? []} sortable={sortable} />
          <BoardTable tableId="done" title="已完成" rows={previewBoard().done ?? []} sortable={sortable} />
        </div>
      </ExampleFrame>
      <Show when={sortable.activeId}>
        <Portal mount={document.body}>
          <RowDragOverlay
            table={overlayTable}
            rowId={String(sortable.activeId)}
            style={sortable.getOverlayStyle()}
          />
        </Portal>
      </Show>
      <p class="text-xs text-muted-foreground">
        两个表共享同一个 <code>useSortable</code> 实例，每个表是一个 sortable 容器（containerId =
        表名）。 跨表拖动由 core 的跨容器 splice 移动统一处理：<code>previewItems</code> 在拖拽中实时重排两表，跟随指针的浮层复刻整行；<code>onChange</code> 在松手时一次性提交完整分表顺序。
      </p>
    </div>
  )
}
