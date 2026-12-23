import { ChangeDetectionStrategy, Component } from '@angular/core'
import { defaultTableFeatures, Table, useTable, type ColumnDef } from '@fex-design/angular/ui/table'
import { mergedData, type MergedRow } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, MergedRow>[] = [
  {
    id: 'name-group',
    header: 'Name',
    meta: { span: { rowSpan: 2 } },
    columns: [{ accessorKey: 'name', header: '', meta: { span: { hidden: true } } }],
  },
  {
    id: 'contact-group',
    header: 'Contact',
    columns: [
      { accessorKey: 'email', header: 'Email', meta: { ellipsis: true } },
      { accessorKey: 'phone', header: 'Phone' },
    ],
  },
  {
    id: 'status-group',
    header: 'Status',
    meta: { span: { rowSpan: 2 } },
    columns: [{ accessorKey: 'status', header: '', meta: { span: { hidden: true } } }],
  },
]

@Component({
  selector: 'merged-cells-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './merged-cells.html',
})
export class MergedCellsExample {
  protected readonly table = useTable(() => ({
    data: mergedData,
    columns,
  }))

  protected readonly onCell = (cell: {
    column: { id: string }
    row: { original: MergedRow }
  }) => {
    const row = cell.row.original
    if ((cell.column.id === 'name' || cell.column.id === 'status') && row.span2)
      return { rowSpan: 2 }
    if ((cell.column.id === 'name' || cell.column.id === 'status') && row.covered)
      return { hidden: true }
    return undefined
  }
}
