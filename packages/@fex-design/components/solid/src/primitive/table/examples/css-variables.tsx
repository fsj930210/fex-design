import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/solid/primitive/table'
import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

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

export function CssVariablesExample() {
  const table = useTable<typeof defaultTableFeatures, TablePerson>({ data: people, columns, getRowId: (row) => row.id })
  return (
    <div class="w-full min-w-0 space-y-4">
      <p class="text-xs text-muted-foreground">
        外观值都走 <code>var(--table-…, 默认值)</code>，默认值就是原先的硬编码值，不设变量时表现不变。下面的例子在容器上覆盖几个变量，表头、单元格、圆角会从同一作用域继承。
      </p>
      <div class="space-y-2">
        <p class={sectionTitleClassName}>默认变量</p>
        <ExampleFrame>
          <RenderTable table={table} border striped />
        </ExampleFrame>
      </div>
      <div class="space-y-2">
        <p class={sectionTitleClassName}>
          覆盖变量：行高 48、横向内边距 16、靛蓝边框与表头底色、12px 圆角
        </p>
        <ExampleFrame>
          <RenderTable table={table} border striped className={customVariables} />
        </ExampleFrame>
      </div>
    </div>
  )
}
