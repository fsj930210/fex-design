import { NgTemplateOutlet } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  TemplateRef,
} from '@angular/core'
import type { Column, TableFeatures } from '@tanstack/angular-table'
import { ArrowDownIcon } from '../../icons/arrow-down'
import { ArrowUpIcon } from '../../icons/arrow-up'
import { ChevronsUpDownIcon } from '../../icons/chevrons-up-down'
import { FunnelIcon } from '../../icons/funnel'
import { Button } from '@fex-design/angular/primitive/button'
import { cn } from '@fex-design/utils'
import type { NativeStyle } from '@fex-design/angular/signals/merge-style'
import { isColumnFilterActive } from './helpers/table-filter-state'

type ColumnLike<TFeatures extends TableFeatures> = Column<TFeatures, any>
type ColumnApi = ColumnLike<any> & Record<string, any>

export type TableSortDirection = 'asc' | 'desc'

/** 传给 `icon` 渲染函数的当前排序状态。 */
export type TableSortState = { sorted: 'none' | TableSortDirection }

/** Angular 图标节点：模板或纯文本（图标组件无法作为值传递时可直接内联 `<svg>` 模板）。 */
export type TableColumnControlIcon = TemplateRef<unknown> | string

/**
 * 图标出口，二选一：
 * - 传对象：按 none / asc / desc 三态各给一个模板或文本，缺省态回落内置箭头；
 * - 传函数：拿 `TableSortState` 自行返回模板或文本。
 * 不传时用内置箭头。
 */
export type TableColumnSortButtonIcon =
  | { none?: TableColumnControlIcon; asc?: TableColumnControlIcon; desc?: TableColumnControlIcon }
  | ((state: TableSortState) => TableColumnControlIcon | null | undefined)

export interface TableColumnSortButtonProps<TFeatures extends TableFeatures> {
  column: ColumnLike<TFeatures>
  class?: string
  style?: NativeStyle
  icon?: TableColumnSortButtonIcon
}

@Component({
  selector: 'span[tableColumnSortButton]',
  standalone: true,
  exportAs: 'tableColumnSortButton',
  imports: [NgTemplateOutlet, Button, ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  templateUrl: './table-column-sort-button.html',
})
export class TableColumnSortButton<TFeatures extends TableFeatures = TableFeatures> {
  readonly column = input.required<ColumnLike<TFeatures>>()
  readonly class = input<string>()
  readonly style = input<NativeStyle>()
  readonly icon = input<TableColumnSortButtonIcon>()

  private readonly api = computed(() => this.column() as unknown as ColumnApi)
  protected readonly canSort = computed(() => Boolean(this.api().getCanSort?.()))
  protected readonly sorted = computed<'none' | TableSortDirection>(() => {
    const value = this.api().getIsSorted?.()
    return value === 'asc' || value === 'desc' ? value : 'none'
  })
  protected readonly state = computed<TableSortState>(() => ({ sorted: this.sorted() }))
  protected readonly label = computed(() => {
    const sorted = this.sorted()
    return sorted === 'asc'
      ? 'Sorted ascending'
      : sorted === 'desc'
        ? 'Sorted descending'
        : 'Sort column'
  })
  private readonly iconValue = computed<TableColumnControlIcon | null | undefined>(() => {
    const icon = this.icon()
    if (icon === undefined) return undefined
    if (typeof icon === 'function') return icon(this.state())
    return icon[this.sorted()]
  })
  protected readonly customTemplate = computed(() => {
    const value = this.iconValue()
    return value instanceof TemplateRef ? value : undefined
  })
  protected readonly customText = computed(() => {
    const value = this.iconValue()
    return typeof value === 'string' ? value : undefined
  })
  protected readonly buttonClass = computed(() =>
    cn('inline-grid size-7 place-items-center rounded hover:bg-muted-background', this.class()),
  )

  protected toggle(event: MouseEvent) {
    this.api().getToggleSortingHandler?.()?.(event)
  }
}
