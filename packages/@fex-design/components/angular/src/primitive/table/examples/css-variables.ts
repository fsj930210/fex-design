import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { people, type TablePerson } from './_table-data-core'
import { TableExampleRender } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  {
    accessorKey: 'progress',
    header: 'Progress',
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

const sectionTitleClassName = 'text-xs font-medium text-muted-foreground'

// 变量写在容器上，表头、单元格、斑马纹、圆角都从同一个作用域继承，不用逐层传 class。
// 颜色用 color-mix 从主题色混出来而不是写死十六进制：写死浅色会在暗色下和白色文字顶在一起。
const customVariables = [
  '[--table-radius:0.75rem]',
  '[--table-row-height:3rem]',
  '[--table-cell-padding-x:1rem]',
  '[--table-cell-padding-y:0.75rem]',
  '[--table-border-color:color-mix(in_srgb,var(--primary)_35%,transparent)]',
  '[--table-header-background:color-mix(in_srgb,var(--primary)_12%,transparent)]',
  '[--table-striped-background:color-mix(in_srgb,var(--primary)_6%,transparent)]',
].join(' ')

@Component({
  selector: 'table-css-variables-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './css-variables.html',
})
export class TableCssVariablesExample {
  protected readonly sectionTitleClassName = sectionTitleClassName
  protected readonly customVariables = customVariables
  protected readonly table = useTable(() => ({
    data: people,
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))
}
