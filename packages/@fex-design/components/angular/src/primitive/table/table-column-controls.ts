import { NgTemplateOutlet } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  TemplateRef,
} from '@angular/core'
import type { Column, TableFeatures } from '@tanstack/angular-table'
import { FunnelIcon } from '../../icons/funnel'
import { Button } from '@fex-design/angular/primitive/button'
import { cn } from '@fex-design/utils'
import type { NativeStyle } from '@fex-design/angular/signals/merge-style'
import { isColumnFilterActive } from './helpers/table-filter-state'
import type { TableColumnControlIcon } from './table-column-sort-button'
import type { TableColumnFilterMeta } from './table-column-filter-panel'

export {
  TableColumnSortButton,
  type TableColumnSortButtonIcon,
  type TableColumnSortButtonProps,
  type TableColumnControlIcon,
  type TableSortDirection,
  type TableSortState,
} from './table-column-sort-button'

type ColumnLike<TFeatures extends TableFeatures> = Column<TFeatures, any>
type ColumnApi = ColumnLike<any> & Record<string, any>

export interface TableColumnFilterTriggerProps<TFeatures extends TableFeatures = TableFeatures> {
  column: ColumnLike<TFeatures>
  class?: string
  style?: NativeStyle
  icon?: TableColumnControlIcon
}

@Component({
  selector: 'span[tableColumnFilterTrigger]',
  standalone: true,
  exportAs: 'tableColumnFilterTrigger',
  imports: [NgTemplateOutlet, Button, FunnelIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  templateUrl: './table-column-filter-trigger.html',
})
export class TableColumnFilterTrigger<TFeatures extends TableFeatures = TableFeatures> {
  readonly column = input.required<ColumnLike<TFeatures>>()
  readonly class = input<string>()
  readonly style = input<NativeStyle>()
  readonly icon = input<TableColumnControlIcon>()
  /** 点击筛选按钮时触发，参数为所在列。 */
  readonly open = output<ColumnLike<TFeatures>>()

  private readonly api = computed(() => this.column() as unknown as ColumnApi)
  protected readonly canFilter = computed(() => Boolean(this.api().getCanFilter?.()))
  // Empty string / empty array are "no filter" states the form controls emit when cleared.
  protected readonly active = computed(() => isColumnFilterActive(this.api().getFilterValue?.()))
  protected readonly label = computed(() =>
    this.active() ? 'Filter column (active)' : 'Filter column',
  )
  private readonly resolvedIcon = computed<TableColumnControlIcon | undefined>(() => {
    const explicit = this.icon()
    if (explicit !== undefined) return explicit
    const meta = (this.api().columnDef as any)?.meta?.filter as
      | TableColumnFilterMeta<TFeatures>
      | undefined
    return meta?.filterIcon
  })
  protected readonly customTemplate = computed(() => {
    const icon = this.resolvedIcon()
    return icon instanceof TemplateRef ? icon : undefined
  })
  protected readonly customText = computed(() => {
    const icon = this.resolvedIcon()
    return typeof icon === 'string' ? icon : undefined
  })
  protected readonly buttonClass = computed(() =>
    cn(
      'inline-grid size-7 place-items-center rounded hover:bg-muted-background data-[active=true]:text-primary',
      this.class(),
    ),
  )
  protected readonly iconClass = computed(() => cn('size-3.5', this.active() && 'fill-current'))

  protected onClick() {
    this.open.emit(this.column())
  }
}
