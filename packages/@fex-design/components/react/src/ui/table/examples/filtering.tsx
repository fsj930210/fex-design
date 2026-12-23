import { ExampleFrame, type TablePerson, filterData, filterDepartments, filterStatuses } from './_table-example-utils'
import type { HeaderContext } from '@fex-design/react/ui/table'
import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/react/ui/table'
import { Button } from '@fex-design/react/ui/button'
import { Slider } from '@fex-design/react/ui/slider'
import { Table, TableColumnFilterPanel } from '@fex-design/react/ui/table'

/**
 * `custom` owns the whole control: the panel hands over `value`, `onChange` and `close`, so anything can
 * drive the filter - here a slider whose position *is* the filter value.
 */
function ProgressFilter({
  value,
  onChange,
  close,
}: {
  value: unknown
  onChange: (value: unknown) => void
  close: () => void
}) {
  const minimum = typeof value === 'number' ? value : 0
  return (
    <div className="w-52 space-y-3 p-1 pb-2">
      <div className="flex items-center justify-between gap-3 px-1 text-xs">
        <span className="text-muted-foreground">Minimum progress</span>
        <span className="font-medium tabular-nums">{minimum}%</span>
      </div>
      <Slider
        className="px-2"
        value={minimum}
        min={0}
        max={100}
        step={5}
        onChange={(next) => onChange(Array.isArray(next) ? (next[0] ?? 0) : next)}
      />
      <div className="flex gap-2">
        {value !== undefined ? (
          <Button
            type="button"
            variant="text"
            size="sm"
            className="flex-1"
            onClick={() => onChange(undefined)}
          >
            Reset
          </Button>
        ) : null}
        <Button type="button" variant="outlined" size="sm" className="flex-1" onClick={close}>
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
    <div className="flex items-center gap-1">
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

export default function Example() {
  const table = useTable({
    data: filterData,
    columns,
    // 内置 filterFns 已由 defaultTableFeatures 注册，列上按名引用即可。
    columnFilters: { manualFiltering: false },
    getRowId: (row) => row.id,
  })
  return (
    <ExampleFrame>
      <Table table={table} scroll={{ x: 800 }} />
    </ExampleFrame>
  )
}
