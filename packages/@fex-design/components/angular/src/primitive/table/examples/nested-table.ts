import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  flexRenderComponent,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { NestedGroupCell } from './_parts/nested-table'
import { nestedData, type GroupPerson } from './_table-data-hierarchy'
import { TableExampleRender, type TableRenderAttrs } from './_parts/table-render'

const EXPAND_COLUMN_ID = '__expand__'

@Component({
  selector: 'table-nested-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nested-table.html',
})
export class TableNestedTableExample {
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
    // 展开列由 useTable 自动插入到最前（沿用 __expand__ id 供 getCellProps 定位）；展开状态本地计算，子行不参与渲染（内容嵌在 name cell）。
    expanded: { id: EXPAND_COLUMN_ID },
    initialState: { expanded: { 'g-01': true } },
  }))

  /** 子行由 TanStack 展开模型产生，但内容嵌在父行 name cell 中，用 CSS 隐藏占位行。 */
  protected readonly getRowProps = (row: any): TableRenderAttrs | undefined =>
    row.depth > 0 ? { style: { display: 'none' } } : undefined

  protected readonly getCellProps = (cell: any): TableRenderAttrs | undefined => {
    if (cell.column.id === EXPAND_COLUMN_ID) return { style: { verticalAlign: 'top' } }
    const group = cell.row.original as GroupPerson
    if (!cell.row.getIsExpanded() || !group.children?.length) return undefined
    return cell.column.id === 'name'
      ? { colSpan: this.parentColumns.length }
      : { style: { display: 'none' } }
  }
}
