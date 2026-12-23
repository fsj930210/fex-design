import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, input } from '@angular/core'
import { Button } from '@fex-design/angular/primitive/button'
import { InputControl, InputRoot } from '@fex-design/angular/primitive/input'
import {
  SelectContent,
  SelectList,
  SelectRoot,
  SelectTrigger,
} from '@fex-design/angular/primitive/select'
import { statusOptions, type PersonStatus } from './editing'

/** 行编辑：三个按钮组成的分段控件，点一下直接改整行草稿。 */
@Component({
  selector: 'div[statusSegments]',
  standalone: true,
  imports: [Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div role="group" aria-label="Edit status" class="inline-flex gap-1">
      @for (option of options; track option.value) {
        <button
          button
          [variant]="option.value === value() ? 'solid' : 'outlined'"
          class="h-7 px-2 text-xs"
          [attr.aria-pressed]="option.value === value()"
          (click)="onChange()(option.value)"
        >
          {{ option.label }}
        </button>
      }
    </div>
  `,
})
export class StatusSegments {
  readonly value = input.required<PersonStatus>()
  readonly onChange = input.required<(next: PersonStatus) => void>()
  protected readonly options = statusOptions as Array<{ value: PersonStatus; label: string }>
}

/** 行编辑行首的名称输入框（受控草稿）。 */
@Component({
  selector: 'div[rowNameEditor]',
  standalone: true,
  imports: [InputRoot, InputControl],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div inputRoot [value]="value()">
      <input
        inputControl
        aria-label="Edit name"
        (input)="onChange()($any($event.target).value)"
      />
    </div>
  `,
})
export class RowNameEditor {
  readonly value = input.required<string>()
  readonly onChange = input.required<(next: string) => void>()
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef)

  constructor() {
    afterNextRender(() => {
      this.host.nativeElement.querySelector('input')?.focus()
    })
  }
}

/** 行编辑的部门下拉。 */
@Component({
  selector: 'div[rowDepartmentEditor]',
  standalone: true,
  imports: [SelectRoot, SelectTrigger, SelectContent, SelectList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div
      selectRoot
      class="w-full"
      [options]="options()"
      [value]="value()"
      (change)="handleChange($event)"
    >
      <div selectTrigger></div>
      <div selectContent>
        <div selectList></div>
      </div>
    </div>
  `,
})
export class RowDepartmentEditor {
  readonly value = input.required<string>()
  readonly options = input.required<Array<{ value: string; label: string }>>()
  readonly onChange = input.required<(next: string) => void>()

  protected handleChange(event: { value: unknown }): void {
    this.onChange()(String(event.value ?? ''))
  }
}

/** 行编辑的操作列：编辑时 Save / Cancel，否则 Edit row。 */
@Component({
  selector: 'span[rowActionsCell]',
  standalone: true,
  imports: [Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    @if (editing()) {
      <span class="inline-flex gap-1">
        <button button (click)="onSave()()">Save</button>
        <button button variant="outlined" (click)="onCancel()()">Cancel</button>
      </span>
    } @else {
      <button button variant="outlined" (click)="onEdit()()">Edit row</button>
    }
  `,
})
export class RowActionsCell {
  readonly editing = input.required<boolean>()
  readonly onSave = input.required<() => void>()
  readonly onCancel = input.required<() => void>()
  readonly onEdit = input.required<() => void>()
}
