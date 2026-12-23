import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core'
import { defaultTableFeatures, Table, useTable, type ColumnDef } from '@fex-design/angular/ui/table'
import { Button } from '@fex-design/angular/ui/button'
import { virtualData, type TablePerson } from './_table-example-utils'

const ROW_HEIGHT = 40

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 240 },
  { accessorKey: 'department', header: 'Department', size: 200 },
  { accessorKey: 'status', header: 'Status', size: 160 },
  { accessorKey: 'progress', header: 'Progress', size: 160 },
]

@Component({
  selector: 'virtual-example',
  standalone: true,
  imports: [Table, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './virtual.html',
})
export class VirtualExample {
  protected readonly rowCount = virtualData.length
  // 虚拟化用 scroll.y 设定视口高度；定位通过组件句柄的 scrollTo。
  protected readonly table = useTable(() => ({
    data: virtualData,
    columns,
    getRowId: (row) => row.id,
  }))
  private readonly tableRef = viewChild.required('tableRef', { read: Table })

  protected scrollToRow(index: number): void {
    this.tableRef().scrollTo({ top: index * ROW_HEIGHT, behavior: 'smooth' })
  }
}
