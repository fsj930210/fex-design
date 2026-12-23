/// <reference types="vue/jsx" />
import { Button } from '@fex-design/vue/ui/button'
import { Slider } from '@fex-design/vue/ui/slider'
import {
  TableColumnFilterPanel,
  defaultTableFeatures,
  type ColumnDef,
} from '@fex-design/vue/ui/table'
import { filterDepartments, filterStatuses, type TablePerson } from './_table-example-utils'

/**
 * `custom` owns the whole control: the panel only hands over `value` and `onChange`, so anything can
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
    <div class="w-52 space-y-3 p-1 pb-2">
      <div class="flex items-center justify-between gap-3 px-1 text-xs">
        <span class="text-muted-foreground">Minimum progress</span>
        <span class="font-medium tabular-nums">{`${minimum}%`}</span>
      </div>
      <Slider
        class="px-2"
        value={minimum}
        min={0}
        max={100}
        step={5}
        onChange={(next: number | number[]) => onChange(Array.isArray(next) ? (next[0] ?? 0) : next)}
      />
      <div class="flex gap-2">
        {value !== undefined ? (
          <Button
            type="button"
            variant="text"
            size="sm"
            class="flex-1"
            onClick={() => onChange(undefined)}
          >
            Reset
          </Button>
        ) : null}
        <Button type="button" variant="outlined" size="sm" class="flex-1" onClick={close}>
          Done
        </Button>
      </div>
    </div>
  )
}

/** Header renderers live outside the component: an inline renderer would remount the popover each render. */
const filterHeader =
  (label: string) =>
  ({ column }: { column: any }) => (
    <div class="flex items-center gap-1">
      <span>{label}</span>
      <TableColumnFilterPanel column={column} />
    </div>
  )

/** 筛选示例的列定义：自定义筛选面板与表头控件都用 JSX 表达。 */
export function createFilteringColumns(): ColumnDef<typeof defaultTableFeatures, TablePerson>[] {
  return [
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
      meta: { filter: { type: 'custom', queryKey: 'progress', popup: ProgressFilter } },
      filterFn: 'greaterThanOrEqualTo',
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ]
}
