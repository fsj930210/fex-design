/// <reference types="vue/jsx" />
import {
  TableColumnFilterPanel,
  defaultTableFeatures,
  type ColumnDef,
  type HeaderContext,
} from '@fex-design/vue/primitive/table'
import ProgressFilter from './_progress-filter.vue'
import { filterDepartments, filterStatuses, type TablePerson } from './_table-example-utils'

/**
 * Columns live outside the component on purpose: `setFilterValue` re-renders the table, and a header
 * renderer defined inline would be a brand new component type every render.
 */
const filterHeader =
  (label: string) =>
  ({ column }: HeaderContext<typeof defaultTableFeatures, TablePerson, unknown>) => (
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
          popup: (context: any) => (
            <ProgressFilter value={context.value} onChange={context.onChange} close={context.close} />
          ),
        },
      },
      filterFn: 'greaterThanOrEqualTo',
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ]
}
