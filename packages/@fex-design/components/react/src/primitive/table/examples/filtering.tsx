import { ExampleFrame, RenderTable, type TablePerson, filterData, filterDepartments, filterStatuses } from './_table-example-utils'
import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/react/primitive/table'
import { Button } from '@fex-design/react/ui/button'
import {
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
} from '@fex-design/react/primitive/slider'
import { TableColumnFilterPanel } from '@fex-design/react/primitive/table'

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
      <SliderRoot
        className="px-2"
        value={[minimum]}
        min={0}
        max={100}
        step={5}
        onChange={(next) => onChange(next[0])}
      >
        <SliderTrack>
          <SliderRange />
        </SliderTrack>
        <SliderThumb index={0} aria-label="Minimum progress" />
      </SliderRoot>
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

/**
 * Columns live outside the component on purpose: `setFilterValue` re-renders the table, and a header
 * renderer defined inline would be a brand new component type every render. React would then remount
 * the header subtree - popover included - so the panel closed itself right after every pick.
 */
const filterHeader =
  (label: string) =>
  ({ column }: { column: any }) => (
    <div className="flex items-center gap-1">
      <span>{label}</span>
      <TableColumnFilterPanel column={column} />
    </div>
  )

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  {
    accessorKey: 'name',
    size: 200,
    header: filterHeader('Name'),
    // Text input: the filter value is a string, matched with `includesString`.
    meta: { filter: { type: 'input', queryKey: 'name' } },
    filterFn: 'includesString',
  },
  {
    accessorKey: 'department',
    size: 200,
    header: filterHeader('Department'),
    // Radio select: one value at a time, matched with `equalsString`.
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
    // Checkbox select: the filter value is an array, matched with `arrIncludes` (one of them).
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
    // Custom control: the filter value is a number, matched with `greaterThanOrEqualTo`.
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
  const table = useTable({
    data: filterData,
    columns,
    getRowId: (row) => row.id,
    // 列筛选本地计算：关掉封装默认的 manualFiltering。
    columnFilters: { manualFiltering: false },
  })
  return (
    <ExampleFrame>
      <RenderTable table={table} scroll={{ x: 800 }} empty="No data" />
    </ExampleFrame>
  )
}
