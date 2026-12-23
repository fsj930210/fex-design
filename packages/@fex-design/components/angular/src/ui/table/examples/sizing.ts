import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import {
  defaultTableFeatures,
  Table,
  getTableLeafColumns,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/ui/table'
import { Radio, RadioGroup, type RadioValue } from '@fex-design/angular/ui/radio'
import { people, type TablePerson } from './_table-example-utils'

type ResizeMode = 'onChange' | 'onEnd'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 220, minSize: 140 },
  { accessorKey: 'department', header: 'Department', size: 180 },
  { accessorKey: 'status', header: 'Status', enableResizing: false },
  { accessorKey: 'progress', header: 'Progress', size: 140 },
]

@Component({
  selector: 'sizing-example',
  standalone: true,
  imports: [Table, Radio, RadioGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sizing.html',
})
export class SizingExample {
  protected readonly resizeMode = signal<ResizeMode>('onChange')
  // 读数与渲染共享同一个实例：Table 用外部 table prop，不再自建。
  protected readonly table = useTable(() => ({
    data: people,
    columns,
    getRowId: (row: TablePerson) => row.id,
    // 提交时机是 resizing feature 的 option，归进 columnResizing 组。
    columnResizing: { columnResizeMode: this.resizeMode() },
  }))

  protected sizes(): string {
    return getTableLeafColumns(this.table)
      .map((column) => `${column.id} ${Math.round(column.getSize())}px`)
      .join(' · ')
  }

  protected setResizeMode(value: RadioValue): void {
    if (value === 'onChange' || value === 'onEnd') this.resizeMode.set(value)
  }
}
