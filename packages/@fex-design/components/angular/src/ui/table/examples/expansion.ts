import { ChangeDetectionStrategy, Component } from '@angular/core'
import { defaultTableFeatures, Table, useTable, type ColumnDef } from '@fex-design/angular/ui/table'
import { expandTreeData, type TreePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TreePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
]

@Component({
  selector: 'expansion-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './expansion.html',
})
export class ExpansionExample {
  protected readonly table = useTable(() => ({
    data: expandTreeData,
    columns,
    getSubRows: (row: TreePerson) => row.children,
    getRowId: (row: TreePerson) => row.id,
    // 展开列自动插入（size: 60）；子行缩进内置；展开状态本地计算。
    expanded: { size: 60 },
    initialState: { expanded: { 'p-01': true, 'p-01-b': true } },
  }))
}
