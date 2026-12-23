import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  flexRenderComponent,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { GroupAverageCell, GroupNameCell, GroupToggleCell } from './_parts/table-cells'
import { groupingData, type TablePerson } from './_table-data-people'
import { TableExampleRender } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  {
    accessorKey: 'department',
    header: 'Department',
    cell: ({ row, getValue }) => {
      if (!row.getIsGrouped()) return null
      return flexRenderComponent(GroupToggleCell, {
        inputs: {
          label: String(getValue()),
          count: row.subRows.length,
        },
      })
    },
  },
  {
    accessorKey: 'name',
    header: 'Name',
    enableGrouping: false,
    cell: ({ row }) =>
      row.getIsGrouped()
        ? null
        : flexRenderComponent(GroupNameCell, { inputs: { name: row.original.name } }),
  },
  {
    accessorKey: 'progress',
    header: 'Progress',
    aggregationFn: 'mean',
    aggregatedCell: ({ getValue }) =>
      flexRenderComponent(GroupAverageCell, { inputs: { value: Math.round(Number(getValue())) } }),
    cell: ({ row }) => String(row.original.progress),
  },
]

@Component({
  selector: 'table-grouping-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './grouping.html',
})
export class TableGroupingExample {
  protected readonly table = useTable(() => ({
    data: groupingData,
    columns,
    getRowId: (row: TablePerson) => row.id,
    // 分组与分组行的展开都本地计算：关掉封装默认的 manual*。
    // groupedColumnMode: false 阻止分组列被重排到最前，展开列才能稳定停在首列。
    grouping: { manualGrouping: false, groupedColumnMode: false },
    // 展开列由 useTable 自动插入到最前，无需手写 createExpandColumn。
    expanded: {},
    initialState: { grouping: ['department'], expanded: true as const },
  }))
}
