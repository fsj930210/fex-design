import { NgTemplateOutlet } from '@angular/common'
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  TemplateRef,
  viewChild,
} from '@angular/core'
import type {
  Cell,
  Header,
  PaginationState,
  Row,
  RowData,
  Table as TanStackTable,
  TableFeatures,
} from '@tanstack/angular-table'
import type { TableDensity } from '@fex-design/core/table/density'
import type { PaginationValue } from '@fex-design/core/pagination/types'
import type {
  TableLoadingProps,
  TableScrollOptions,
  TableStickyOptions,
} from '@fex-design/angular/primitive/table'
import { Pagination } from '@fex-design/angular/ui/pagination'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { mergeStyle } from '@fex-design/angular/signals/merge-style'
import { cn } from '@fex-design/utils'
import { RenderTable } from './table-render'
import { contentTemplate, contentText } from './table-render-helpers'
import type {
  ColumnDragConfig,
  RowDragConfig,
  TableCellAttrs,
  TableClassNames,
  TableContextMenuOptions,
  TableFooterConfig,
  TableHandle,
  TableHeadAttrs,
  TablePaginationOptions,
  TablePaginationTotalContext,
  TableRowAttrs,
  TableScrollPosition,
  TableStyles,
  TableVirtualOptions,
} from './table-types'

interface MutableTable {
  atoms?: { pagination?: { get?: () => PaginationState | undefined } }
  state?: { pagination?: PaginationState | undefined }
  getState?: () => { pagination?: PaginationState | undefined }
  getFilteredRowModel?: () => { rows: readonly unknown[] }
  getRowModel: () => { rows: readonly unknown[] }
  setPagination?: (value: PaginationState) => void
  resetRowSelection?: () => void
  resetSorting?: () => void
  resetColumnFilters?: () => void
  setGlobalFilter?: (value: undefined) => void
}

/** UI Table：只消费 table 实例，能力开关全在 useTable；此处只做渲染组合与交互入口映射。 */
@Component({
  selector: 'div[table]:not([tableRender])',
  standalone: true,
  exportAs: 'table',
  imports: [NgTemplateOutlet, RenderTable, Pagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClassName()',
    '[style]': 'hostStyle()',
    'data-slot': 'table-ui',
  },
  templateUrl: './table.html',
})
export class Table<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> implements TableHandle
{
  readonly table = input.required<TanStackTable<TFeatures, TData>>()
  readonly pagination = input<boolean | TablePaginationOptions>(false)
  readonly toolbar = input<string | number | TemplateRef<unknown> | undefined>()
  readonly caption = input<string | number | TemplateRef<unknown> | undefined>()
  readonly footer = input<string | number | TemplateRef<unknown> | TableFooterConfig | undefined>()
  readonly footerSticky = input(false, { transform: booleanAttribute })
  readonly empty = input<string | number | TemplateRef<unknown> | false | undefined>()
  readonly virtual = input<boolean | TableVirtualOptions, boolean | TableVirtualOptions | ''>(false, {
    transform: (value) => (value === '' ? true : value),
  })
  readonly contextMenu = input<boolean | TableContextMenuOptions>(false)
  readonly columnDrag = input<boolean | ColumnDragConfig>(false)
  readonly rowDrag = input<boolean | RowDragConfig<TData>>(false)

  readonly onRow =
    input<((row: Row<TFeatures, TData>, index: number) => TableRowAttrs | undefined) | undefined>()
  readonly onHeaderRow =
    input<
      | ((
          headerGroup: { headers: Header<TFeatures, TData>[] },
          index: number,
        ) => TableRowAttrs | undefined)
      | undefined
    >()
  readonly onCell =
    input<((cell: Cell<TFeatures, TData>) => TableCellAttrs | undefined) | undefined>()
  readonly onHeaderCell =
    input<((header: Header<TFeatures, TData>) => TableHeadAttrs | undefined) | undefined>()
  readonly scrollChange = output<TableScrollPosition>()

  readonly loading = input<boolean | TableLoadingProps>(false)
  readonly scroll = input<TableScrollOptions>()
  readonly border = input(false, { transform: booleanAttribute })
  readonly striped = input(false, { transform: booleanAttribute })
  readonly density = input<TableDensity>()
  readonly sticky = input<boolean | TableStickyOptions>(false)
  readonly hoverable = input(true, { transform: booleanAttribute })
  readonly classNames = input<TableClassNames>()
  readonly styles = input<TableStyles>()

  protected readonly cn = cn
  protected readonly hostClassName = createHostClassName(() =>
    cn('flex w-full min-w-0 flex-col gap-3', this.classNames()?.root),
  )
  protected readonly hostStyle = computed(() => mergeStyle(this.styles()?.root))

  private readonly mutableTable = computed(() => this.table() as unknown as MutableTable)
  // TanStack 的 Table 在 exactOptionalPropertyTypes 下对泛型不可协变；渲染管线只调用其公开方法，
  // 在边界处统一擦除为 any（调用方仍拿到带泛型的 Table 输入）。
  protected readonly renderTable = computed<TanStackTable<any, any>>(
    () => this.table() as unknown as TanStackTable<any, any>,
  )
  // 内部 TableRender 的句柄：命令式滚动委托给它，不接触裸 DOM。
  private readonly render = viewChild.required(RenderTable)

  protected readonly toolbarTemplate = computed(() => contentTemplate(this.toolbar()))
  protected readonly toolbarText = computed(() => contentText(this.toolbar()))
  protected readonly resolvedEmpty = computed<string | number | TemplateRef<unknown> | undefined>(
    () => {
      const empty = this.empty()
      const value = empty === undefined ? 'No data' : empty
      return value === false ? undefined : value
    },
  )
  protected readonly contextMenuOptions = computed<TableContextMenuOptions | undefined>(() => {
    const value = this.contextMenu()
    if (!value) return undefined
    return value === true ? {} : value
  })

  protected readonly paginationConfig = computed<TablePaginationOptions | undefined>(() => {
    const value = this.pagination()
    if (!value) return undefined
    return value === true ? {} : value
  })
  // Angular adapter atoms are signal-backed, so reading them in computed stays reactive.
  private readonly paginationState = computed<Partial<PaginationState>>(() => {
    const table = this.mutableTable()
    return (
      table.atoms?.pagination?.get?.() ??
      table.state?.pagination ??
      table.getState?.()?.pagination ??
      {}
    )
  })
  protected readonly paginationPage = computed(() => (this.paginationState().pageIndex ?? 0) + 1)
  protected readonly paginationPageSize = computed(() => this.paginationState().pageSize ?? 10)
  protected readonly paginationTotal = computed(() => {
    const table = this.mutableTable()
    return (
      this.paginationConfig()?.total ??
      table.getFilteredRowModel?.().rows.length ??
      table.getRowModel().rows.length
    )
  })
  protected readonly paginationClassNames = computed(
    () => this.paginationConfig()?.classNames ?? {},
  )
  protected readonly paginationTotalTemplate = computed(() => {
    const showTotal = this.paginationConfig()?.showTotal
    return showTotal instanceof TemplateRef
      ? (showTotal as TemplateRef<TablePaginationTotalContext>)
      : undefined
  })
  protected readonly paginationShowTotal = computed(() => {
    const showTotal = this.paginationConfig()?.showTotal
    return showTotal === true || showTotal instanceof TemplateRef
  })

  scrollTo(options: { top?: number; left?: number; behavior?: ScrollBehavior }): void {
    this.render().scrollTo(options)
  }

  clearSelection(): void {
    this.mutableTable().resetRowSelection?.()
  }

  clearSort(): void {
    this.mutableTable().resetSorting?.()
  }

  clearFilter(): void {
    const table = this.mutableTable()
    table.resetColumnFilters?.()
    table.setGlobalFilter?.(undefined)
  }

  protected handleScroll(position: { top: number; left: number; max: number }): void {
    this.scrollChange.emit(position)
  }

  protected handlePaginationChange(value: PaginationValue): void {
    this.mutableTable().setPagination?.({ pageIndex: value.page - 1, pageSize: value.pageSize })
    this.paginationConfig()?.onChange?.(value)
  }
}
