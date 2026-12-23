import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/react/primitive/table'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'
import { RenderTable } from './_table-render'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'progress', header: 'Progress', cell: ({ getValue }) => `${getValue<number>()}%`, meta: { align: 'end' } },
]

/** LTR 与 RTL：外层容器 dir 切换，列对齐与固定列偏移都走 CSS 逻辑属性自动镜像。 */
export function DirectionExample() {
  const table = useTable({ data: people, columns, getRowId: (row) => row.id })
  return (
    <div className="grid w-full gap-6 lg:grid-cols-2">
      {(['ltr', 'rtl'] as const).map((direction) => (
        <section key={direction} className="grid min-w-0 gap-3 rounded-lg border p-4" dir={direction}>
          <strong>{direction === 'ltr' ? 'LTR · 左到右' : 'RTL · 右到左'}</strong>
          <ExampleFrame>
            <RenderTable table={table} />
          </ExampleFrame>
          <p className="text-xs text-muted-foreground">外层容器 dir 切换，列对齐与固定列偏移都走 CSS 逻辑属性自动镜像。</p>
        </section>
      ))}
    </div>
  )
}
