import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  flexRenderComponent,
  Table,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/ui/table'
import { NestedGroupCell } from './_parts/nested-table'
import { nestedData, type GroupPerson } from './_table-example-utils'

const EXPAND_COLUMN_ID = '__expand__'

@Component({
  selector: 'nested-table-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nested-table.html',
})
export class NestedTableExample {
  private readonly parentColumns: ColumnDef<typeof defaultTableFeatures, GroupPerson>[] = [
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => {
        const group = row.original
        return flexRenderComponent(NestedGroupCell, {
          inputs: {
            name: group.name,
            open: row.getIsExpanded(),
            children: group.children ?? [],
          },
        })
      },
    },
    { accessorKey: 'department', header: 'Department' },
    { accessorKey: 'status', header: 'Status' },
    {
      accessorKey: 'progress',
      header: 'Progress',
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ]

  protected readonly table = useTable(() => ({
    data: nestedData,
    columns: this.parentColumns,
    getSubRows: (row: GroupPerson) => row.children,
    getRowId: (row: GroupPerson) => row.id,
    // 展开列由 useTable 自动插入到最前（沿用 __expand__ id 供 onCell 定位）；展开状态本地计算，子行不参与渲染（内容嵌在 name cell）。
    expanded: { id: EXPAND_COLUMN_ID },
    initialState: { expanded: { 'g-01': true } },
  }))

  /** 子行由 TanStack 展开模型产生，但内容嵌在父行的 name cell 中，隐藏这些占位行。 */
  protected readonly onRow = (row: any) => (row.depth > 0 ? { hidden: true } : undefined)

  protected readonly onCell = (cell: {
    column: { id: string }
    row: { original: GroupPerson; getIsExpanded: () => boolean }
  }) => {
    // 展开列的按钮单元格与内嵌子表格的高单元格同行，靠顶部对齐按钮，避免按钮垂直居中。
    if (cell.column.id === EXPAND_COLUMN_ID) return { style: { verticalAlign: 'top' } }
    const group = cell.row.original
    if (!cell.row.getIsExpanded() || !group.children?.length) return undefined
    return cell.column.id === 'name'
      ? { colSpan: this.parentColumns.length }
      : { hidden: true }
  }
}
