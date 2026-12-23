import { ChangeDetectionStrategy, Component, input } from '@angular/core'
import {
  defaultTableFeatures,
  Table,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/ui/table'
import type { TablePerson } from '../_table-example-utils'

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
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [table]="table" [scroll]="{ x: 520 }"></div>`,
})
export class NestedChildTable {
  readonly rows = input.required<TablePerson[]>()
  protected readonly table = useTable(() => ({
    data: this.rows(),
    columns: childColumns,
    getRowId: (row) => row.id,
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
