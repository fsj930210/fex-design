import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
} from '@angular/core'
import { Button } from '@fex-design/angular/primitive/button'
import { InputControl, InputRoot } from '@fex-design/angular/primitive/input'
import {
  SelectContent,
  SelectList,
  SelectRoot,
  SelectTrigger,
  type SelectChangeMeta,
} from '@fex-design/angular/primitive/select'

export type EditableField = 'name' | 'status' | 'progress'
export type EditorValue = string | number
export type PersonStatus = 'active' | 'paused' | 'invited'

export const statusLabels: Record<PersonStatus, string> = {
  active: 'Active',
  paused: 'Paused',
  invited: 'Invited',
}

export const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({
  value,
  label,
}))

/** 输入框编辑器：回车或失焦提交，Esc 放弃。 */
@Component({
  selector: 'div[nameEditorCell]',
  standalone: true,
  imports: [InputRoot, InputControl],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div inputRoot [defaultValue]="String(value())">
      <input
        inputControl
        aria-label="Edit name"
        (blur)="onCommit()(String($any($event.target).value ?? ''))"
        (keydown)="onKeydown($event)"
      />
    </div>
  `,
})
export class NameEditorCell {
  protected readonly String = String
  readonly value = input.required<EditorValue>()
  readonly onCommit = input.required<(next: EditorValue) => void>()
  readonly onCancel = input.required<() => void>()
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef)

  constructor() {
    afterNextRender(() => {
      this.host.nativeElement.querySelector('input')?.focus()
    })
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') (event.target as HTMLInputElement).blur()
    if (event.key === 'Escape') this.onCancel()()
  }
}

/** 下拉编辑器：选中即提交；下拉关掉却没选，按放弃处理。 */
@Component({
  selector: 'div[statusEditorCell]',
  standalone: true,
  imports: [SelectRoot, SelectTrigger, SelectContent, SelectList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div
      selectRoot
      class="w-full"
      [options]="options"
      [value]="String(value())"
      [defaultOpen]="true"
      (change)="handleChange($event)"
    >
      <div selectTrigger></div>
      <div selectContent>
        <div selectList></div>
      </div>
    </div>
  `,
})
export class StatusEditorCell {
  protected readonly String = String
  readonly value = input.required<EditorValue>()
  readonly onCommit = input.required<(next: EditorValue) => void>()
  readonly onCancel = input.required<() => void>()
  protected readonly options = statusOptions

  protected handleChange(event: { value: unknown; details?: SelectChangeMeta }): void {
    this.onCommit()(String(event.value ?? ''))
  }
}

/** 自定义编辑器：不是输入框也能编辑。任何组件接上 value / commit / cancel 就是一个单元格编辑器。 */
@Component({
  selector: 'div[progressEditorCell]',
  standalone: true,
  imports: [Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div
      role="group"
      aria-label="Edit progress"
      class="inline-flex items-center gap-1"
      (focusout)="handleFocusOut($event)"
      (keydown)="handleKeydown($event)"
    >
      <button
        button
        variant="outlined"
        class="h-6 w-6 px-0"
        aria-label="Decrease progress"
        (click)="step(-5)"
      >
        −
      </button>
      <span class="w-10 text-center tabular-nums">{{ draft() }}%</span>
      <button
        button
        variant="outlined"
        class="h-6 w-6 px-0"
        aria-label="Increase progress"
        (click)="step(5)"
      >
        +
      </button>
    </div>
  `,
})
export class ProgressEditorCell {
  readonly value = input.required<EditorValue>()
  readonly onCommit = input.required<(next: EditorValue) => void>()
  readonly onCancel = input.required<() => void>()
  protected readonly draft = linkedSignal<number>(() => Number(this.value()) || 0)

  protected step(delta: number): void {
    this.draft.update((current) => Math.min(100, Math.max(0, current + delta)))
  }

  protected handleFocusOut(event: FocusEvent): void {
    // 焦点还在组内（从一个按钮跳到另一个）不算离开。
    const group = event.currentTarget as HTMLElement
    if (!group.contains(event.relatedTarget as Node | null)) this.onCommit()(this.draft())
  }

  protected handleKeydown(event: KeyboardEvent): void {
    // Enter 交给分组里的按钮自己触发，不在这里统一提交（否则会提交加/减之前的旧值）。
    if (event.key === 'Escape') this.onCancel()()
  }
}

/** 每列挂一个编辑器；换字段只是换这里的映射。 */
@Component({
  selector: 'div[cellEditorHost]',
  standalone: true,
  imports: [Button, NameEditorCell, StatusEditorCell, ProgressEditorCell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    @if (editing()) {
      @switch (field()) {
        @case ('name') {
          <div
            nameEditorCell
            [value]="value()"
            [onCommit]="onCommit()"
            [onCancel]="onCancel()"
          ></div>
        }
        @case ('status') {
          <div
            statusEditorCell
            [value]="value()"
            [onCommit]="onCommit()"
            [onCancel]="onCancel()"
          ></div>
        }
        @case ('progress') {
          <div
            progressEditorCell
            [value]="value()"
            [onCommit]="onCommit()"
            [onCancel]="onCancel()"
          ></div>
        }
      }
    } @else {
      <button
        button
        variant="text"
        class="h-auto px-0 text-inherit"
        (click)="onStart()()"
      >
        {{ label() }}
      </button>
    }
  `,
})
export class CellEditorHost {
  readonly field = input.required<EditableField>()
  readonly value = input.required<EditorValue>()
  readonly editing = input.required<boolean>()
  readonly onStart = input.required<() => void>()
  readonly onCommit = input.required<(next: EditorValue) => void>()
  readonly onCancel = input.required<() => void>()
  protected readonly label = computed(() => {
    const field = this.field()
    const value = this.value()
    if (field === 'progress') return `${value ?? ''}%`
    if (field === 'status') return statusLabels[value as PersonStatus] ?? String(value ?? '')
    return String(value ?? '')
  })
}
