import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import {
  defaultTableFeatures,
  flexRenderComponent,
  Table,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/ui/table'
import { SortHeaderCell } from './_parts/table-header-cells'
import { people, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) =>
      flexRenderComponent(SortHeaderCell, { inputs: { label: 'Name', column } }),
  },
  {
    accessorKey: 'department',
    header: ({ column }) =>
      flexRenderComponent(SortHeaderCell, { inputs: { label: 'Department', column } }),
  },
  {
    accessorKey: 'status',
    header: ({ column }) =>
      flexRenderComponent(SortHeaderCell, { inputs: { label: 'Status', column } }),
  },
  {
    accessorKey: 'progress',
    header: ({ column }) =>
      flexRenderComponent(SortHeaderCell, { inputs: { label: 'Progress', column } }),
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

@Component({
  selector: 'column-context-menu-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './column-context-menu.html',
})
export class ColumnContextMenuExample {
  protected readonly lastAction = signal('右键任意表头打开菜单')
  protected readonly table = useTable(() => ({
    data: people,
    columns,
    getRowId: (row: TablePerson) => row.id,
    // 菜单里的 Sort 子项与表头排序按钮都要本地排序生效。
    sorting: { manualSorting: false },
  }))

  /** 每个表头都是右键触发区（整块 th 都能右键）。 */
  protected readonly headerAttrs = (header: { column: { id: string } }) => ({
    onContextMenu: () => this.lastAction.set(`已打开「${header.column.id}」列的右键菜单`),
  })
}
