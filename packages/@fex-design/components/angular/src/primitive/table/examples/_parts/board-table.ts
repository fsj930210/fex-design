/**
 * 看板里的单张表：React `cross-table-row-dnd.tsx` 的 BoardTable 内联组件，
 * 拆成独立部件以复用 Table 部件与 Sortable 宿主注册。
 */
import { ChangeDetectionStrategy, Component, input } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
  type SortableContextValue,
} from '@fex-design/angular/primitive/table'
import type { TablePerson } from '../_table-data-core'
import { TableSortableHost, sortableMotionStyle } from './table-sortable'
import { TableExampleRender, type TableRenderAttrs } from './table-render'

export type Board = Record<string, TablePerson[]>

export type BoardSortable = SortableContextValue<Record<string, string[]>>

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
]

@Component({
  selector: 'table-board',
  standalone: true,
  imports: [TableExampleRender, TableSortableHost],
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

  protected readonly getRowProps = (row: { id: unknown }): TableRenderAttrs => {
    const id = String(row.id)
    const tableId = this.tableId()
    const sortable = this.sortable()
    return {
      class: 'cursor-grab touch-none',
      // 行本身不挂 motion style：<td> 已带同一份 FLIP 位移/透明度，避免 tr + td 嵌套 transform 翻倍。
      dataSortableId: id,
      dataSortableContainerId: tableId,
      pointerdown: (event: PointerEvent) => sortable.startDrag(event, id, tableId),
    }
  }

  protected readonly getCellProps = (cell: { row: { id: unknown } }): TableRenderAttrs => {
    const id = String(cell.row.id)
    return {
      dataSortableMotionId: id,
      style: sortableMotionStyle(this.sortable(), id),
    }
  }
}
