import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { people, type TablePerson } from './_table-data-core'
import { TableExampleRender } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
]

const sectionTitleClassName = 'text-xs font-medium text-muted-foreground'

@Component({
  selector: 'table-presentation-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './presentation.html',
})
export class TablePresentationExample {
  protected readonly sectionTitleClassName = sectionTitleClassName
  protected readonly emptyColumns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = columns
  protected readonly table = useTable(() => ({
    data: people,
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))
  protected readonly emptyTable = useTable(() => ({
    data: [] as TablePerson[],
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))
  protected readonly loadingTable = useTable(() => ({
    data: people,
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))
}
