import {
  useTable,
  defaultTableFeatures,
  type ColumnDef,
} from '@fex-design/solid/primitive/table'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxLabel,
  CheckboxRoot,
} from '@fex-design/solid/primitive/checkbox'
import { createSignal } from 'solid-js'
import {
  ExampleFrame,
  managedPeople,
  RenderTable,
  type ManagedPerson,
} from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, ManagedPerson>[] = [
  { accessorKey: 'name', header: 'Name', size: 200 },
  { accessorKey: 'department', header: 'Department', size: 170 },
  { accessorKey: 'location', header: 'Location', size: 160 },
  { accessorKey: 'status', header: 'Status', size: 130 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 140,
    meta: { align: 'end' },
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

export function BorderStripedExample() {
  const table = useTable<typeof defaultTableFeatures, ManagedPerson>({
    data: managedPeople,
    columns,
    getRowId: (row) => row.id,
  })
  const [border, setBorder] = createSignal(false)
  const [striped, setStriped] = createSignal(true)
  return (
    <div class="w-full min-w-0 space-y-3">
      <div class="flex flex-wrap items-center gap-3 text-xs">
        <CheckboxRoot>
          <CheckboxControl
            checked={border()}
            onChange={(event) => setBorder(event.currentTarget.checked)}
          />
          <CheckboxIndicator />
          <CheckboxLabel>边框</CheckboxLabel>
        </CheckboxRoot>
        <CheckboxRoot>
          <CheckboxControl
            checked={striped()}
            onChange={(event) => setStriped(event.currentTarget.checked)}
          />
          <CheckboxIndicator />
          <CheckboxLabel>斑马纹</CheckboxLabel>
        </CheckboxRoot>
      </div>
      <ExampleFrame>
        <RenderTable table={table} border={border()} striped={striped()} />
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">
        <code>border</code> 给每个单元格画网格线并关掉表头短竖线，<code>striped</code>{' '}
        给偶数行加底色；两个开关互不依赖，颜色分别由 <code>--table-border-color</code> 与{' '}
        <code>--table-striped-background</code> 控制。
      </p>
    </div>
  )
}
