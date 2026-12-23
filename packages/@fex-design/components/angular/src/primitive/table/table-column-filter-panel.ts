import { NgTemplateOutlet } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  TemplateRef,
  viewChild,
} from '@angular/core'
import type { CellData, Column, RowData, TableFeatures } from '@tanstack/angular-table'
import { FunnelIcon } from '../../icons/funnel'
import { Button } from '@fex-design/angular/primitive/button'
import { InputControl, InputRoot } from '@fex-design/angular/primitive/input'
import { Popover, PopoverContent, PopoverPortal, PopoverTrigger } from '@fex-design/angular/primitive/popover'
import { SelectContent, SelectList, SelectRoot } from '@fex-design/angular/primitive/select'
import type { NativeStyle } from '@fex-design/angular/signals/merge-style'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { cn } from '@fex-design/utils'
import { isColumnFilterActive } from './helpers/table-filter-state'
import type { TableColumnControlIcon } from './table-column-sort-button'

export type TableColumnFilterType = 'radio-select' | 'checkbox-select' | 'input' | 'custom'

/** 选项文案：纯文本或模板（模板可放徽标、图标等复杂内容）。 */
export type TableColumnFilterOptionLabel = string | number | TemplateRef<unknown>

export interface TableColumnFilterOption {
  value: string | number
  label: TableColumnFilterOptionLabel
  disabled?: boolean
}

export interface TableColumnFilterPopupProps<TFeatures extends TableFeatures = TableFeatures> {
  column: Column<TFeatures, any>
  value: unknown
  onChange: (value: unknown) => void
  /** 主动收起筛选浮层；自定义面板操作完成后可调用。 */
  close: () => void
  meta: TableColumnFilterMeta<TFeatures>
}

export interface TableColumnFilterPopupContext<TFeatures extends TableFeatures = TableFeatures> {
  $implicit: TableColumnFilterPopupProps<TFeatures>
  column: Column<TFeatures, any>
  value: unknown
  onChange: (value: unknown) => void
  close: () => void
  meta: TableColumnFilterMeta<TFeatures>
}

export interface TableColumnFilterMeta<TFeatures extends TableFeatures = TableFeatures> {
  type: TableColumnFilterType
  queryKey?: string
  defaultValue?: unknown
  filterIcon?: TableColumnControlIcon
  options?: readonly TableColumnFilterOption[]
  /** 自定义筛选面板模板，上下文为 `TableColumnFilterPopupContext`。 */
  popup?: TemplateRef<TableColumnFilterPopupContext<TFeatures>>
}

declare module '@tanstack/table-core' {
  interface ColumnMeta<
    TFeatures extends TableFeatures,
    TData extends RowData,
    TValue extends CellData = CellData,
  > {
    filter?: TableColumnFilterMeta<TFeatures>
  }
}

/** 每个部位 className 与 style 成对提供，样式全部可覆盖。 */
export interface TableColumnFilterPanelClassNames {
  trigger?: string
  content?: string
  input?: string
  list?: string
}

export interface TableColumnFilterPanelStyles {
  trigger?: NativeStyle
  content?: NativeStyle
  input?: NativeStyle
  list?: NativeStyle
}

export interface TableColumnFilterPanelProps<TFeatures extends TableFeatures = TableFeatures> {
  column: Column<TFeatures, any>
  trigger?: TableColumnControlIcon
  classNames?: TableColumnFilterPanelClassNames
  styles?: TableColumnFilterPanelStyles
  placement?: 'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight'
}

type ColumnApi = Column<any, any> & Record<string, any>

@Component({
  selector: 'span[tableColumnFilterPanel]',
  standalone: true,
  exportAs: 'tableColumnFilterPanel',
  imports: [
    NgTemplateOutlet,
    Button,
    FunnelIcon,
    InputRoot,
    InputControl,
    SelectRoot,
    SelectContent,
    SelectList,
    Popover,
    PopoverTrigger,
    PopoverPortal,
    PopoverContent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  templateUrl: './table-column-filter-panel.html',
})
export class TableColumnFilterPanel<TFeatures extends TableFeatures = TableFeatures> {
  readonly column = input.required<Column<TFeatures, any>>()
  readonly trigger = input<TableColumnControlIcon>()
  readonly classNames = input<TableColumnFilterPanelClassNames>()
  readonly styles = input<TableColumnFilterPanelStyles>()
  readonly placement = input<'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight'>('bottomLeft')

  private readonly popover = viewChild<Popover>('popover')

  private readonly api = computed(() => this.column() as unknown as ColumnApi)
  protected readonly meta = computed(
    () => (this.column().columnDef as any)?.meta?.filter as TableColumnFilterMeta<TFeatures> | undefined,
  )
  protected readonly visible = computed(
    () => Boolean(this.meta() && this.api().getCanFilter?.()),
  )
  protected readonly activeValue = computed(() => this.api().getFilterValue?.())
  protected readonly value = computed(() =>
    this.activeValue() === undefined ? this.meta()?.defaultValue : this.activeValue(),
  )
  protected readonly active = computed(() => isColumnFilterActive(this.activeValue()))
  protected readonly triggerLabel = computed(() =>
    this.active() ? 'Filter column (active)' : 'Filter column',
  )
  protected readonly triggerClass = computed(() =>
    cn(
      'inline-grid size-7 place-items-center rounded hover:bg-muted-background data-[active=true]:text-primary',
      this.classNames()?.trigger,
    ),
  )
  protected readonly contentClass = computed(() => cn('min-w-52', this.classNames()?.content))
  protected readonly customTrigger = computed(() => {
    const icon = this.trigger() ?? this.meta()?.filterIcon
    return icon instanceof TemplateRef ? icon : undefined
  })
  protected readonly customTriggerText = computed(() => {
    const icon = this.trigger() ?? this.meta()?.filterIcon
    return typeof icon === 'string' ? icon : undefined
  })
  protected readonly multiple = computed(() => this.meta()?.type === 'checkbox-select')
  protected readonly selectedValues = computed<SelectionValue | SelectionValue[] | undefined>(() => {
    const value = this.value()
    if (!this.multiple()) return value as SelectionValue | undefined
    if (Array.isArray(value)) return value as SelectionValue[]
    return value === undefined ? [] : [value as SelectionValue]
  })
  protected readonly inputValue = computed(() => String(this.value() ?? ''))
  protected readonly selectOptions = computed(() =>
    (this.meta()?.options ?? []).map((option) => ({
      value: option.value,
      label: this.labelText(option.label),
      disabled: option.disabled,
    })),
  )
  protected readonly listProps = computed(() => ({
    class: cn('max-h-none p-0', this.classNames()?.list),
  }))
  protected readonly popupContext = computed<TableColumnFilterPopupContext<TFeatures> | undefined>(() => {
    const meta = this.meta()
    if (!meta) return undefined
    const close = () => this.popover()?.overlay.close()
    const props: TableColumnFilterPopupProps<TFeatures> = {
      column: this.column(),
      value: this.value(),
      onChange: (nextValue) => this.commit(nextValue),
      close,
      meta,
    }
    return {
      $implicit: props,
      column: props.column,
      value: props.value,
      onChange: props.onChange,
      close,
      meta,
    }
  })

  protected filterIconClass(active: boolean) {
    return cn('size-3.5', active && 'fill-current')
  }

  protected commit(nextValue: unknown) {
    this.api().setFilterValue?.(isColumnFilterActive(nextValue) ? nextValue : undefined)
  }

  protected onInputChange(event: Event) {
    const target = event.target as HTMLInputElement | null
    this.commit(target?.value ?? '')
  }

  protected onInputKeydown(event: KeyboardEvent) {
    // 输入实时生效，Enter 确认并收起；输入法组合中的 Enter 不当作确认。
    if (event.key !== 'Enter' || event.isComposing) return
    event.preventDefault()
    this.popover()?.overlay.close()
  }

  protected onSelectChange(nextValue: unknown, popover: Popover) {
    this.commit(nextValue)
    // 单选一次即定，选完收起；多选与输入保持打开。
    if (this.meta()?.type === 'radio-select') popover.overlay.close()
  }

  protected labelTemplate(label: TableColumnFilterOptionLabel) {
    return label instanceof TemplateRef ? label : undefined
  }

  protected labelText(label: TableColumnFilterOptionLabel) {
    return label instanceof TemplateRef ? '' : String(label)
  }

  protected labelTemplateFor(value: string | number) {
    const option = this.meta()?.options?.find((item) => item.value === value)
    return option ? this.labelTemplate(option.label) : undefined
  }

  protected labelTextFor(value: string | number) {
    const option = this.meta()?.options?.find((item) => item.value === value)
    return option ? this.labelText(option.label) : String(value)
  }
}
