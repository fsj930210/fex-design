import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  getTableLeafColumns,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { Radio, RadioGroup, type RadioValue } from '@fex-design/angular/primitive/radio'
import { people, type TablePerson } from './_table-data-core'
import { TableExampleRender } from './_parts/table-render'

type ResizeMode = 'onChange' | 'onEnd'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 220, minSize: 140 },
  { accessorKey: 'department', header: 'Department', size: 180 },
  { accessorKey: 'status', header: 'Status', enableResizing: false },
  { accessorKey: 'progress', header: 'Progress', size: 140 },
]

@Component({
  selector: 'table-sizing-example',
  standalone: true,
  imports: [TableExampleRender, Radio, RadioGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sizing.html',
})
export class TableSizingExample {
  protected readonly resizeMode = signal<ResizeMode>('onChange')
  protected readonly table = useTable(() => ({
    data: people,
    columns,
    getRowId: (row: TablePerson) => row.id,
    // 提交时机是 resizing feature 的 option，归进 columnResizing 组。
    columnResizing: { columnResizeMode: this.resizeMode() },
  }))

  protected sizes(): string {
    return getTableLeafColumns(this.table)
      .map((column: any) => `${column.id} ${Math.round(column.getSize())}px`)
      .join(' · ')
  }

  protected setResizeMode(value: RadioValue): void {
    if (value === 'onChange' || value === 'onEnd') this.resizeMode.set(value)
  }
}
