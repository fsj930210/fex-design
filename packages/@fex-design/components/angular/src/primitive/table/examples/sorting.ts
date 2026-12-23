import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import {
  defaultTableFeatures,
  flexRenderComponent,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import {
  SortArrowHeaderCell,
  SortGlyphHeaderCell,
  SortHeaderCell,
} from './_parts/table-header-cells'
import { people, type TablePerson } from './_table-data-core'
import { TableExampleRender } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  {
    accessorKey: 'name',
    // 默认三态箭头：升序 / 降序 / 取消，点击方向与顺序由 TanStack 决定。
    header: ({ column }) =>
      flexRenderComponent(SortHeaderCell, { inputs: { label: 'Name', column } }),
  },
  {
    accessorKey: 'progress',
    // icon 传对象：三态各给节点，没给的态回落内置箭头。
    header: ({ column }) =>
      flexRenderComponent(SortArrowHeaderCell, { inputs: { label: 'Progress', column } }),
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
  {
    accessorKey: 'department',
    // icon 传函数：up / down 两个图标各自按方向高亮，unsorted 时都是 muted。
    header: ({ column }) =>
      flexRenderComponent(SortGlyphHeaderCell, { inputs: { label: 'Department', column } }),
  },
  { accessorKey: 'status', header: 'Status' },
]

@Component({
  selector: 'table-sorting-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sorting.html',
})
export class TableSortingExample {
  protected readonly multi = signal(false)
  protected readonly table = useTable(() => ({
    data: people,
    columns,
    // 单列 / 多列互斥：多列只是把 enableMultiSort 打开，点击追加不需要按 Shift。
    sorting: {
      enableMultiSort: this.multi(),
      // 关掉「必须按 Shift 才算追加」的默认推断：多列模式下直接点第二列就叠加。
      // enableMultiSort 为 false 时 getCanMultiSort 返回 false，这个事件不会被当成多列。
      isMultiSortEvent: () => true,
      manualSorting: false,
    },
    getRowId: (row: TablePerson) => row.id,
  }))

  protected toggleSortMode(): void {
    this.multi.update((value) => !value)
    this.table.setSorting([])
  }
}
