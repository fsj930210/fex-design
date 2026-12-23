import { ExampleFrame, type TablePerson, filterData, filterDepartments, filterStatuses } from './_table-example-utils'
import {
  Table,
  TableColumnFilterPanel,
  defaultTableFeatures,
  useTable,
  type ColumnDef,
  type HeaderContext,
} from '@fex-design/solid/ui/table'
import { Show } from 'solid-js'
import { Button } from '@fex-design/solid/ui/button'
import { Slider } from '@fex-design/solid/ui/slider'

/**
 * `custom` owns the whole control: the panel hands over `value`, `onChange` and `close`, so anything can
 * drive the filter - here a slider whose position *is* the filter value.
 */
function ProgressFilter(props: {
  value: unknown
  onChange: (value: unknown) => void
  close: () => void
}) {
  const minimum = () => (typeof props.value === 'number' ? props.value : 0)
  return (
    <div class="w-52 space-y-3 p-1 pb-2">
      <div class="flex items-center justify-between gap-3 px-1 text-xs">
        <span class="text-muted-foreground">Minimum progress</span>
        <span class="font-medium tabular-nums">{minimum()}%</span>
      </div>
      <Slider
        class="px-2"
        value={minimum()}
        min={0}
        max={100}
        step={5}
        onChange={(next) => props.onChange(Array.isArray(next) ? (next[0] ?? 0) : next)}
      />
      <div class="flex gap-2">
        <Show when={props.value !== undefined}>
          <Button
            type="button"
            variant="text"
            size="sm"
            class="flex-1"
            onClick={() => props.onChange(undefined)}
          >
            Reset
          </Button>
        </Show>
        <Button type="button" variant="outlined" size="sm" class="flex-1" onClick={props.close}>
          Done
        </Button>
      </div>
    </div>
  )
}

/** Header renderers live outside the component: an inline renderer would remount the popover each render. */
const filterHeader =
  (label: string) =>
  ({ column }: HeaderContext<typeof defaultTableFeatures, TablePerson, unknown>) => (
    <div class="flex items-center gap-1">
      <span>{label}</span>
      <TableColumnFilterPanel column={column as any} />
    </div>
  )

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  {
    accessorKey: 'name',
    size: 200,
    header: filterHeader('Name'),
    meta: { filter: { type: 'input', queryKey: 'name' } },
    filterFn: 'includesString',
  },
  {
    accessorKey: 'department',
    size: 200,
    header: filterHeader('Department'),
    meta: {
      filter: {
        type: 'radio-select',
        queryKey: 'department',
        options: filterDepartments.map((value) => ({ value, label: value })),
      },
    },
    filterFn: 'equalsString',
  },
  {
    accessorKey: 'status',
    size: 200,
    header: filterHeader('Status'),
    meta: {
      filter: {
        type: 'checkbox-select',
        queryKey: 'status',
        options: filterStatuses.map((value) => ({ value, label: value })),
      },
    },
    filterFn: 'arrIncludes',
  },
  {
    accessorKey: 'progress',
    size: 200,
    header: filterHeader('Progress'),
    meta: {
      filter: {
        type: 'custom',
        queryKey: 'progress',
        popup: ProgressFilter,
      },
    },
    filterFn: 'greaterThanOrEqualTo',
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

export function FilteringExample() {
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: filterData,
    columns,
    getRowId: (row) => row.id,
    // 列筛选本地计算：关掉封装默认的 manualFiltering。
    columnFilters: { manualFiltering: false },
  }))
  return (
    <ExampleFrame>
      <Table table={table} scroll={{ x: 800 }} />
    </ExampleFrame>
  )
}
