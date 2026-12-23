import { ChangeDetectionStrategy, Component } from '@angular/core'
import { getTableExpandedRowIds, getTableSubRows } from '@fex-design/core/table/tree'
import { defaultTableFeatures, Table, useTable, type ColumnDef } from '@fex-design/angular/ui/table'
import { treeTableData, type Team } from './_table-example-utils'

// 展开列自动插入到最前（size: 60）；子行仍按每层 20px 缩进。
const columns: ColumnDef<typeof defaultTableFeatures, Team>[] = [
  { accessorKey: 'name', header: 'Team', size: 260 },
  { accessorKey: 'lead', header: 'Lead', size: 180 },
  { accessorKey: 'headcount', header: 'Headcount', size: 120, meta: { align: 'end' } },
]

@Component({
  selector: 'tree-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tree.html',
})
export class TreeExample {
  protected readonly table = useTable(() => ({
    data: treeTableData,
    columns,
    getSubRows: (row: Team) => getTableSubRows(row),
    getRowId: (row: Team) => row.id,
    // 整行点击切换展开（expandRowByClick）与子行缩进（indent）都内置；展开状态本地计算。
    expanded: { expandRowByClick: true, size: 60 },
    // `expanded: true` 会展开全部层级；只展开第一层就用 id 集合（antd `defaultExpandAllRows` 的等价物）。
    initialState: { expanded: getTableExpandedRowIds(treeTableData, { maxDepth: 1 }) },
  }))
}
