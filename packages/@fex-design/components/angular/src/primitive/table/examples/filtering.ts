import { ChangeDetectionStrategy, Component, computed, TemplateRef, viewChild } from '@angular/core'
import { Button } from '@fex-design/angular/primitive/button'
import {
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
} from '@fex-design/angular/primitive/slider'
import {
  defaultTableFeatures,
  flexRenderComponent,
  TableColumnFilterPanel,
  useTable,
  type ColumnDef,
  type HeaderContext,
} from '@fex-design/angular/primitive/table'
import { filterData, filterDepartments, filterStatuses, type TablePerson } from './_table-data-people'
import { FilterHeaderCell } from './_parts/table-header-cells'
import { TableExampleRender } from './_parts/table-render'

const filterHeader =
  (label: string) =>
  ({ column }: HeaderContext<typeof defaultTableFeatures, TablePerson, unknown>) =>
    flexRenderComponent(FilterHeaderCell, { inputs: { label, column } })

const baseColumns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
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
]

function progressColumn(
  popup: TemplateRef<any> | undefined,
): ColumnDef<typeof defaultTableFeatures, TablePerson> {
  return {
    accessorKey: 'progress',
    size: 200,
    header: filterHeader('Progress'),
    // Custom control: the filter value is a number, matched with `greaterThanOrEqualTo`.
    meta: { filter: { type: 'custom', queryKey: 'progress', ...(popup === undefined ? {} : { popup }) } },
    filterFn: 'greaterThanOrEqualTo',
    cell: ({ getValue }) => `${getValue<number>()}%`,
  }
}

@Component({
  selector: 'table-filtering-example',
  standalone: true,
  imports: [TableExampleRender, SliderRoot, SliderTrack, SliderRange, SliderThumb, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './filtering.html',
})
export class TableFilteringExample {
  private readonly progressPopup = viewChild<TemplateRef<any>>('progressFilter')
  private readonly columns = computed<ColumnDef<typeof defaultTableFeatures, TablePerson>[]>(() => [
    ...baseColumns,
    progressColumn(this.progressPopup()),
  ])
  protected readonly table = useTable(() => ({
    data: filterData,
    columns: this.columns(),
    getRowId: (row: TablePerson) => row.id,
    // 列筛选本地计算：关掉封装默认的 manualFiltering。
    columnFilters: { manualFiltering: false },
  }))

  protected minimum(value: unknown): number {
    return typeof value === 'number' ? value : 0
  }

  protected setProgress(commit: (value: unknown) => void, next: number | number[]): void {
    commit(Array.isArray(next) ? (next[0] ?? 0) : next)
  }
}
