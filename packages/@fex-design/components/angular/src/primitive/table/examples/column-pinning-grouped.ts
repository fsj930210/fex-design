import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { groupedPinData, type GroupedPerson } from './_table-data-pinning'
import { TableExampleRender } from './_parts/table-render'

// 固定列本身是分组列：Identity 分组下 Name 固定、Department 不固定。
// 表头 Identity 因此跨固定区与滚动区，两段各渲染一次。
// 列宽合计 1570，比文档卡片宽，保证任何容器下都有横向滚动可看。
const columns: ColumnDef<typeof defaultTableFeatures, GroupedPerson>[] = [
  {
    id: 'identity',
    header: 'Identity',
    columns: [
      { accessorKey: 'name', header: 'Name', size: 180 },
      { accessorKey: 'department', header: 'Department', size: 150 },
    ],
  },
  { accessorKey: 'status', header: 'Status', size: 130 },
  { accessorKey: 'email', header: 'Email', size: 240 },
  { accessorKey: 'joined', header: 'Joined', size: 150 },
  {
    id: 'contact',
    header: 'Contact',
    columns: [
      { accessorKey: 'phone', header: 'Phone', size: 170 },
      { accessorKey: 'timezone', header: 'Timezone', size: 150 },
      { accessorKey: 'location', header: 'Location', size: 160 },
    ],
  },
  {
    id: 'metrics',
    header: 'Metrics',
    columns: [
      { accessorKey: 'progress', header: 'Progress', size: 120 },
      { accessorKey: 'level', header: 'Level', size: 120 },
    ],
  },
]

@Component({
  selector: 'table-column-pinning-grouped-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './column-pinning-grouped.html',
})
export class TableColumnPinningGroupedExample {
  protected readonly table = useTable(() => ({
    data: groupedPinData,
    columns,
    getRowId: (row: GroupedPerson) => row.id,
    initialState: {
      // v9 要求 start 与 end 同时给出，缺一个会在 end 区域求叶列时抛错。
      columnPinning: { start: ['name'], end: [] },
    },
  }))
}
