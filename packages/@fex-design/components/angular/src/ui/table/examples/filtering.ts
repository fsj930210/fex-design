import { ChangeDetectionStrategy, Component, computed, TemplateRef, viewChild } from '@angular/core'
import {
  defaultTableFeatures,
  flexRenderComponent,
  Table,
  useTable,
  type ColumnDef,
  type HeaderContext,
} from '@fex-design/angular/ui/table'
import { Button } from '@fex-design/angular/ui/button'
import { Slider } from '@fex-design/angular/ui/slider'
import { FilterHeaderCell } from './_parts/table-header-cells'
import { filterData, filterDepartments, filterStatuses, type TablePerson } from './_table-example-utils'

const filterHeader =
  (label: string) =>
  ({ column }: HeaderContext<typeof defaultTableFeatures, TablePerson, unknown>) =>
    flexRenderComponent(FilterHeaderCell, { inputs: { label, column } })

const baseColumns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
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
]

function progressColumn(
  popup: TemplateRef<any> | undefined,
): ColumnDef<typeof defaultTableFeatures, TablePerson> {
  return {
    accessorKey: 'progress',
    size: 200,
    header: filterHeader('Progress'),
    meta: { filter: { type: 'custom', queryKey: 'progress', ...(popup === undefined ? {} : { popup }) } },
    filterFn: 'greaterThanOrEqualTo',
    cell: ({ getValue }) => `${getValue<number>()}%`,
  }
}

@Component({
  selector: 'filtering-example',
  standalone: true,
  imports: [Table, Slider, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './filtering.html',
})
export class FilteringExample {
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
