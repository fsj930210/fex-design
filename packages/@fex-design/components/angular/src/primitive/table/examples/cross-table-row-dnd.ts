import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import {
  defaultTableFeatures,
  useSortable,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { BoardTable, type Board } from './_parts/board-table'
import { RowDragOverlay } from './_parts/sortable-overlays'
import type { TablePerson } from './_table-data-core'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
]

const initial: Board = {
  backlog: [
    { id: 'a-1', name: 'Ada', department: 'Engineering', status: 'active', progress: 30 },
    { id: 'a-2', name: 'Grace', department: 'Platform', status: 'active', progress: 50 },
  ],
  done: [{ id: 'd-1', name: 'Alan', department: 'Research', status: 'paused', progress: 80 }],
}

@Component({
  selector: 'table-cross-table-row-dnd-example',
  standalone: true,
  imports: [BoardTable, RowDragOverlay],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cross-table-row-dnd.html',
})
export class TableCrossTableRowDndExample {
  protected readonly board = signal<Board>(initial)

  // items 是「已提交顺序」，拖拽中保持不变；previewItems 只用于渲染。
  private readonly ids = computed<Record<string, string[]>>(() =>
    Object.fromEntries(
      Object.entries(this.board()).map(([tableId, rows]) => [tableId, rows.map((row) => row.id)]),
    ),
  )
  private readonly containerId = signal('default')

  protected readonly binding = useSortable<Record<string, string[]>>(
    () => ({
      items: this.ids(),
      onChange: (next) => {
        const byId = new Map(
          Object.values(this.board())
            .flat()
            .map((row) => [row.id, row] as const),
        )
        this.board.set(
          Object.fromEntries(
            Object.entries(next).map(([tableId, tableIds]) => [
              tableId,
              tableIds
                .map((id) => byId.get(String(id)))
                .filter((row): row is TablePerson => row !== undefined),
            ]),
          ),
        )
      },
    }),
    this.containerId,
  )

  private readonly allRows = computed(() => Object.values(this.board()).flat())
  private readonly byId = computed(() => new Map(this.allRows().map((row) => [row.id, row])))
  protected readonly previewBoard = computed<Board>(() =>
    Object.fromEntries(
      Object.entries(this.binding.previewItems()).map(([tableId, rowIds]) => [
        tableId,
        rowIds
          .map((id) => this.byId().get(String(id)))
          .filter((row): row is TablePerson => row !== undefined),
      ]),
    ),
  )
  protected readonly overlayTable = useTable(() => ({
    data: this.allRows(),
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))
  protected readonly activeId = computed(() => {
    const id = this.binding.snapshot().activeId
    return id ? String(id) : null
  })
}
