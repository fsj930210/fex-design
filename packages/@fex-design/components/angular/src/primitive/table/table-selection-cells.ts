import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core'
import { injectFlexRenderContext } from '@tanstack/angular-table'
import { CheckboxControl, CheckboxIndicator, CheckboxRoot } from '@fex-design/angular/primitive/checkbox'
import { Radio, RadioGroup } from '@fex-design/angular/primitive/radio'
import type { SelectionCheckboxProps, SelectionRowInfo } from '@fex-design/core/table/use-table-options'

type SelectionRow = {
  id: string
  index: number
  original: unknown
  getCanSelect: () => boolean
  getIsSelected: () => boolean
  getIsSomeSelected: () => boolean
  getToggleSelectedHandler: () => (event: unknown) => void
  toggleSelected: (selected?: boolean) => void
}

type SelectionHeaderTable = {
  getIsAllRowsSelected: () => boolean
  getIsSomeRowsSelected: () => boolean
  getToggleAllRowsSelectedHandler: () => (event: unknown) => void
}

type SelectionHeaderContext = { table: SelectionHeaderTable }
type SelectionCellContext = { row: SelectionRow }

@Component({
  selector: 'div[tableSelectionHeaderCell]',
  standalone: true,
  imports: [CheckboxRoot, CheckboxControl, CheckboxIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  templateUrl: './table-selection-header-cell.html',
})
export class TableSelectionHeaderCell {
  protected readonly ctx = injectFlexRenderContext<SelectionHeaderContext>()
  readonly getHeaderCheckboxProps = input<
    (() => SelectionCheckboxProps | undefined) | undefined
  >()
  protected extra() {
    return this.getHeaderCheckboxProps()?.()
  }
  protected disabled() {
    return this.extra()?.disabled
  }
  protected label() {
    return this.extra()?.label ?? 'Select all rows'
  }
  protected title() {
    return this.extra()?.title
  }
  protected toggleAll(event: Event) {
    this.ctx.table.getToggleAllRowsSelectedHandler()(event)
  }
}

@Component({
  selector: 'div[tableSelectionCell]',
  standalone: true,
  imports: [CheckboxRoot, CheckboxControl, CheckboxIndicator, RadioGroup, Radio],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  templateUrl: './table-selection-cell.html',
})
export class TableSelectionCell {
  protected readonly ctx = injectFlexRenderContext<SelectionCellContext>()
  readonly type = input<'checkbox' | 'radio'>('checkbox')
  readonly ariaLabel = input('Select row')
  readonly getCheckboxProps = input<
    ((row: SelectionRowInfo) => SelectionCheckboxProps | undefined) | undefined
  >()

  extra() {
    return this.getCheckboxProps()?.({
      id: this.ctx.row.id,
      index: this.ctx.row.index,
      original: this.ctx.row.original,
    })
  }

  disabled() {
    return this.extra()?.disabled ?? !this.ctx.row.getCanSelect()
  }

  label() {
    return this.extra()?.label ?? `${this.ariaLabel()} ${this.ctx.row.id}`
  }

  title() {
    return this.extra()?.title
  }

  toggle(event: Event) {
    this.ctx.row.getToggleSelectedHandler()(event)
  }

  select() {
    this.ctx.row.toggleSelected(true)
  }

  radioValue() {
    return this.ctx.row.getIsSelected() ? this.ctx.row.id : ''
  }
}
