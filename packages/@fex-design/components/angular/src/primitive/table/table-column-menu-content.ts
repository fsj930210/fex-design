import { NgTemplateOutlet } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  TemplateRef,
} from '@angular/core'
import type { Column, RowData, Table, TableFeatures } from '@tanstack/angular-table'
import type { ColumnAutoSizeOptions } from '@fex-design/core/table/column-auto-size'
import { ArrowDownIcon } from '../../icons/arrow-down'
import { ArrowUpIcon } from '../../icons/arrow-up'
import { CheckIcon } from '@fex-design/angular/icons/check'
import { ChevronsUpDownIcon } from '../../icons/chevrons-up-down'
import { PinIcon } from '../../icons/pin'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxRoot,
} from '@fex-design/angular/primitive/checkbox'
import {
  MenuItem,
  SubMenu,
  SubMenuContent,
  SubMenuTrigger,
} from '@fex-design/angular/primitive/menu'
import { menuItemLabelClassName } from '@fex-design/components-styles/menu'
import {
  autosizeAll,
  autosizeColumn,
  canAutosizeAll,
  canAutosizeColumn,
  columnVisibilityEntries,
  defaultColumnMenuActions,
  getColumnMoveState,
  getColumnPinState,
  getColumnSortState,
  resetColumnOrder,
  resetColumnSize,
  toggleColumnEntry,
  type TableColumnMenuAction,
  type TableColumnMenuActionContext,
  type TableColumnMenuActionKey,
} from './table-column-menu-actions'

export type TableColumnMenuItem<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> = TableColumnMenuActionKey | (string & {}) | TableColumnMenuAction<TFeatures, TData>

export interface TableColumnMenuContentProps<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> extends TableColumnMenuActionContext<TFeatures, TData> {
  items?: readonly TableColumnMenuItem<TFeatures, TData>[]
  strategies?: Partial<Record<string, TableColumnMenuAction<TFeatures, TData>>>
}

export interface ResolvedColumnMenuAction {
  key: string
  action: TableColumnMenuAction<any, any>
}

@Component({
  selector: 'span[tableColumnMenuContent]',
  standalone: true,
  exportAs: 'tableColumnMenuContent',
  imports: [
    NgTemplateOutlet,
    MenuItem,
    SubMenu,
    SubMenuTrigger,
    SubMenuContent,
    CheckboxRoot,
    CheckboxControl,
    CheckboxIndicator,
    ArrowDownIcon,
    ArrowUpIcon,
    CheckIcon,
    ChevronsUpDownIcon,
    PinIcon,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  templateUrl: './table-column-menu-content.html',
})
export class TableColumnMenuContent<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> {
  readonly column = input.required<Column<TFeatures, TData>>()
  readonly table = input.required<Table<TFeatures, TData>>()
  readonly items = input<readonly TableColumnMenuItem<TFeatures, TData>[]>()
  readonly strategies = input<Partial<Record<string, TableColumnMenuAction<TFeatures, TData>>>>()
  readonly onAutosizeColumn = input<
    ((column: Column<TFeatures, TData>, table: Table<TFeatures, TData>) => void) | undefined
  >()
  readonly onAutosizeAll = input<((table: Table<TFeatures, TData>) => void) | undefined>()
  readonly autoSizeOptions = input<ColumnAutoSizeOptions | undefined>()

  protected readonly menuItemLabelClassName = menuItemLabelClassName
  protected readonly sortOptions = [
    { value: 'none', label: 'No sort' },
    { value: 'asc', label: 'Ascending' },
    { value: 'desc', label: 'Descending' },
  ] as const
  protected readonly pinOptions = [
    { value: 'none', label: 'No Pin' },
    { value: 'start', label: 'Pin Left' },
    { value: 'end', label: 'Pin Right' },
  ] as const

  protected readonly actionContext = computed<TableColumnMenuActionContext<TFeatures, TData>>(
    () => ({
      column: this.column(),
      table: this.table(),
      onAutosizeColumn: this.onAutosizeColumn(),
      onAutosizeAll: this.onAutosizeAll(),
      autoSizeOptions: this.autoSizeOptions(),
    }),
  )
  protected readonly templateContext = computed(() => {
    const ctx = this.actionContext()
    return {
      $implicit: ctx,
      column: ctx.column,
      table: ctx.table,
      onAutosizeColumn: ctx.onAutosizeColumn,
      onAutosizeAll: ctx.onAutosizeAll,
      autoSizeOptions: ctx.autoSizeOptions,
    }
  })
  protected readonly resolvedItems = computed<ResolvedColumnMenuAction[]>(() => {
    const list =
      this.items() ??
      (Object.keys(defaultColumnMenuActions) as TableColumnMenuActionKey[])
    const strategies = this.strategies()
    return list.map((item, index) => {
      if (typeof item === 'string') {
        const action =
          strategies?.[item] ??
          defaultColumnMenuActions[item as TableColumnMenuActionKey] ??
          ({ key: item } as TableColumnMenuAction)
        return { key: action.key ?? item, action }
      }
      return { key: item.key ?? String(index), action: item }
    })
  })

  private readonly sortState = computed(() => getColumnSortState(this.column() as any))
  private readonly pinState = computed(() => getColumnPinState(this.column() as any))
  private readonly visibilityEntries = computed(() => columnVisibilityEntries(this.table() as any))
  protected readonly currentSort = computed(() => this.sortState().current)
  protected readonly currentPin = computed(() => this.pinState().current)
  protected readonly autosizeThisEnabled = computed(() =>
    canAutosizeColumn(this.column() as any),
  )
  protected readonly autosizeAllEnabled = computed(() => canAutosizeAll(this.table() as any))
  private readonly moveLeft = computed(() =>
    getColumnMoveState(this.column() as any, this.table() as any, -1),
  )
  private readonly moveRight = computed(() =>
    getColumnMoveState(this.column() as any, this.table() as any, 1),
  )
  private readonly leftDisabled = computed(() => this.moveLeft().disabled)
  private readonly rightDisabled = computed(() => this.moveRight().disabled)

  protected canSort() {
    return this.sortState().canSort
  }
  protected canPin() {
    return this.pinState().canPin
  }
  protected entries() {
    return this.visibilityEntries()
  }
  protected moveDisabled(offset: -1 | 1) {
    return offset === -1 ? this.leftDisabled() : this.rightDisabled()
  }

  protected actionTemplate(entry: ResolvedColumnMenuAction) {
    const template = entry.action.template ?? entry.action.render?.(this.actionContext())
    return template instanceof TemplateRef ? template : undefined
  }

  protected applySort(value: 'none' | 'asc' | 'desc') {
    const column = this.column() as any
    if (value === 'none') column.clearSorting?.()
    else column.toggleSorting?.(value === 'desc')
  }

  protected applyPin(value: 'none' | 'start' | 'end') {
    ;(this.column() as any).pin?.(value === 'none' ? false : value)
  }

  protected move(offset: -1 | 1) {
    if (offset === -1) this.moveLeft().run()
    else this.moveRight().run()
  }

  protected toggleVisibility(column: any) {
    toggleColumnEntry(column)
  }

  protected autosizeThisColumn() {
    autosizeColumn(this.actionContext(), this.column() as any)
  }

  protected autosizeAllColumns() {
    autosizeAll(this.actionContext())
  }

  protected resetSize() {
    resetColumnSize(this.column() as any)
  }

  protected resetOrder() {
    resetColumnOrder(this.table() as any)
  }
}
