/**
 * 看板里的单张表：React `cross-table-row-dnd.tsx` 的 BoardTable 内联组件，
 * 拆成独立部件以复用 Table UI 与 Sortable 宿主注册。
 */
import { ChangeDetectionStrategy, Component, input } from '@angular/core'
import {
  defaultTableFeatures,
  Table,
  useTable,
  type ColumnDef,
  type SortableContextValue,
  type TableCellAttrs,
} from '@fex-design/angular/ui/table'
import { cn } from '@fex-design/utils'
import type { TablePerson } from '../_table-example-utils'
import { TableSortableHost, sortableMotionStyle } from './table-sortable'

export type Board = Record<string, TablePerson[]>

export type BoardSortable = SortableContextValue<Record<string, string[]>>

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
]

@Component({
  selector: 'board-table',
  standalone: true,
  imports: [Table, TableSortableHost],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './board-table.html',
})
export class BoardTable {
  readonly tableId = input.required<string>()
  readonly title = input.required<string>()
  readonly rows = input.required<TablePerson[]>()
  readonly sortable = input.required<BoardSortable>()

  protected readonly table = useTable(() => ({
    data: this.rows(),
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))

  protected readonly rowProps = (row: { id: unknown }) => {
    const id = String(row.id)
    const tableId = this.tableId()
    const sortable = this.sortable()
    return {
      class: cn('cursor-grab touch-none'),
      // 行本身不挂 motion style：<td> 已带同一份 FLIP 位移/透明度，避免 tr + td 嵌套 transform 翻倍。
      'data-sortable-id': id,
      'data-sortable-container-id': tableId,
      onPointerDown: (event: PointerEvent) => sortable.startDrag(event, id, tableId),
    }
  }

  protected readonly cellProps = (cell: { row: { id: unknown } }): TableCellAttrs => {
    const id = String(cell.row.id)
    return {
      'data-sortable-motion-id': id,
      style: sortableMotionStyle(this.sortable(), id),
    }
  }
}
