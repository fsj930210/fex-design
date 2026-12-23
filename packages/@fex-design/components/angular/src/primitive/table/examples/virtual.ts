import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  TableVirtualBody,
  useTable,
  FlexRender,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { virtualData, virtualRowCount, type TablePerson } from './_table-data-people'
import { TableColGroup } from './_parts/table-col-group'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 240 },
  { accessorKey: 'department', header: 'Department', size: 200 },
  { accessorKey: 'status', header: 'Status', size: 160 },
  { accessorKey: 'progress', header: 'Progress', size: 160 },
]

@Component({
  selector: 'table-virtual-example',
  standalone: true,
  imports: [
    TableRoot,
    TableHeader,
    TableHead,
    TableRow,
    TableVirtualBody,
    TableColGroup,
    FlexRender,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './virtual.html',
})
export class TableVirtualExample {
  protected readonly rowCount = virtualRowCount
  protected readonly table = useTable(() => ({
    data: virtualData,
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))
  protected readonly leafColumns = () => getTableOrderedLeafColumns(this.table)
  protected readonly headerGroups = () => this.table.getHeaderGroups()
  protected readonly tableRows = () => this.table.getRowModel().rows
  protected readonly visibleCells = (row: any) => getTableVisibleCells(this.table, row)
  protected readonly itemKey = (_: number, row: { id: string }) => row.id
}
