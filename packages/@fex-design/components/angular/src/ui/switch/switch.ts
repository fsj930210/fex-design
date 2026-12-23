import { NativeControlTarget } from '@fex-design/angular/directives/native-control-target'
import { mergeStyle } from '@fex-design/angular/signals/merge-style'
import type { NativeAttributes } from '@fex-design/angular/directives/native-attributes'
import type { SpinnerSize } from '@fex-design/core/spinner/types'
import { NgTemplateOutlet } from '@angular/common'
import type {
  SwitchClassNames,
  SwitchShape,
  SwitchSize,
  SwitchStyles,
} from '@fex-design/core/switch/types'
import { switchClassName } from '@fex-design/components-styles/switch'
import { cn } from '@fex-design/utils'
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  type OnInit,
  computed,
  forwardRef,
  input,
  output,
  signal,
  type TemplateRef,
} from '@angular/core'
import { NG_VALUE_ACCESSOR } from '@angular/forms'
import { Spinner } from '@fex-design/angular/primitive/spinner'
import { SwitchContent, SwitchThumb } from '@fex-design/angular/primitive/switch'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { FormControlBase } from '../../forms/form-control-base'

@Component({
  selector: 'button[switch]',
  hostDirectives: [NativeControlTarget],
  standalone: true,
  imports: [NgTemplateOutlet, Spinner, SwitchContent, SwitchThumb],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Switch), multi: true }],
  host: {
    type: 'button',
    role: 'switch',
    '[disabled]': 'disabled() || loading()',
    '[attr.aria-checked]': 'currentChecked()',
    '[attr.aria-busy]': 'loading() || null',
    '[attr.data-state]': 'currentChecked() ? "checked" : "unchecked"',
    '[attr.data-disabled]': "disabled() ? '' : null",
    '[attr.data-loading]': "loading() ? '' : null",
    '[attr.data-size]': 'size()',
    '[attr.data-shape]': 'shape()',
    '[class]': 'hostClassName()',
    '[style]': 'styles().root',
    '(click)': 'handleClick($event)',
    'data-slot': 'switch',
  },
  templateUrl: './switch.html',
})
export class Switch extends FormControlBase<boolean> implements OnInit {
  readonly checkedContentProps = input<Pick<NativeAttributes, 'class' | 'style'>>()
  readonly uncheckedContentProps = input<Pick<NativeAttributes, 'class' | 'style'>>()
  readonly thumbProps = input<Pick<NativeAttributes, 'class' | 'style'>>()
  protected readonly cn = cn
  protected readonly mergeStyle = mergeStyle
  readonly spinnerProps = input<{
    class?: string | undefined
    style?: string | undefined
    size?: SpinnerSize | undefined
    indicator?: TemplateRef<unknown> | undefined
  }>()
  readonly checked = input<boolean | undefined>()
  readonly defaultChecked = input(false, { transform: booleanAttribute })
  readonly disabled = input(false, { transform: booleanAttribute })
  readonly loading = input(false, { transform: booleanAttribute })
  readonly size = input<SwitchSize>('md')
  readonly shape = input<SwitchShape>('rounded')
  readonly checkedContent = input<string | TemplateRef<unknown> | undefined>()
  readonly uncheckedContent = input<string | TemplateRef<unknown> | undefined>()
  readonly classNames = input<SwitchClassNames>({})
  readonly styles = input<SwitchStyles<string>>({})
  readonly onChange = output<{ checked: boolean; event: MouseEvent }>()
  private readonly internalChecked = signal(false)
  ngOnInit() {
    this.internalChecked.set(this.defaultChecked())
  }
  readonly currentChecked = computed(
    () => this.checked() ?? (this.hasFormValue() ? this.formValue() : this.internalChecked()),
  )
  protected readonly hostClassName = createHostClassName(() =>
    cn(switchClassName({ size: this.size(), shape: this.shape() }), this.classNames().root),
  )
  handleClick(event: MouseEvent) {
    if (event.defaultPrevented || this.disabled() || this.loading()) return
    const checked = !this.currentChecked()
    if (this.checked() === undefined) {
      this.internalChecked.set(checked)
    }
    this.onChange.emit({ checked, event })
    this.emitFormValue(checked)
    this.markFormTouched()
  }
  protected template(value: string | TemplateRef<unknown> | undefined) {
    return typeof value === 'string' || value === undefined ? null : value
  }
  protected text(value: string | TemplateRef<unknown> | undefined) {
    return typeof value === 'string' ? value : ''
  }
}
