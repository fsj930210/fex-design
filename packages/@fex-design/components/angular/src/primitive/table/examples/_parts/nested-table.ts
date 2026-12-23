/** Primitive 嵌套子表：与 UI 版对齐，拆成部件以复用渲染管线。 */
import { ChangeDetectionStrategy, Component, input } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import type { TablePerson } from '../_table-data-core'
import { TableExampleRender } from './table-render'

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

@Component({
  selector: 'nested-child-table',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div tableExampleRender [table]="table" [scroll]="{ x: 520 }"></div>
  `,
})
export class NestedChildTable {
  readonly rows = input.required<TablePerson[]>()
  protected readonly table = useTable(() => ({
    data: this.rows(),
    columns: childColumns,
    getRowId: (row: TablePerson) => row.id,
  }))
}

@Component({
  selector: 'div[nestedGroupCell]',
  standalone: true,
  imports: [NestedChildTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div>
      {{ name() }}
      @if (open() && children().length) {
        <div class="mt-3 p-2">
          <nested-child-table [rows]="children()" />
        </div>
      }
    </div>
  `,
})
export class NestedGroupCell {
  readonly name = input.required<string>()
  readonly open = input.required<boolean>()
  readonly children = input.required<TablePerson[]>()
}
