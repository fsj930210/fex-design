import type { SelectValueCustomization } from '@fex-design/angular/primitive/select'
import { cn } from '@fex-design/utils'
import type { NativeAttributes } from '@fex-design/angular/directives/native-attributes'
import { NgTemplateOutlet } from '@angular/common'
import {
  normalizeSelectOptions,
  type SelectFieldNames,
  type SelectItem,
} from '@fex-design/core/select/normalize-options'
import type {
  SelectFilterOption,
  SelectOption,
  SelectVirtualOptions,
} from '@fex-design/core/select/types'
import type { SelectionValue } from '@fex-design/core/selection/types'
import type { PopoverOptions } from '@fex-design/core/popover/types'
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  forwardRef,
  input,
  output,
  TemplateRef,
} from '@angular/core'
import { NG_VALUE_ACCESSOR } from '@angular/forms'
import {
  SelectContent,
  SelectList,
  SelectRoot,
  SelectTrigger,
  type SelectChangeMeta,
} from '@fex-design/angular/primitive/select'
import { FormControlBase } from '../../forms/form-control-base'

export type SelectInputProps = ReturnType<SelectTrigger['inputProps']>

export type SelectPopoverProps = Omit<PopoverOptions, 'onOpenChange'> & {
  onOpenChange?: (open: boolean) => void
}

@Component({
  selector: 'div[select]',
  standalone: true,
  imports: [NgTemplateOutlet, SelectRoot, SelectTrigger, SelectContent, SelectList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Select), multi: true }],
  templateUrl: './select.html',
})
export class Select<TItem extends object = SelectOption> extends FormControlBase<
  SelectionValue | SelectionValue[] | undefined
> {
  readonly triggerProps = input<
    Pick<NativeAttributes, 'class' | 'style'> & {
      inputProps?: ReturnType<SelectTrigger['inputProps']> | undefined
      placeholder?: string | undefined
      maxTagCount?: number | undefined
      valueProps?: SelectValueCustomization | undefined
    }
  >()
  readonly contentProps = input<
    Pick<NativeAttributes, 'class' | 'style'> &
      Partial<Pick<SelectContent, 'popupRender'>> & {
        portalProps?: ReturnType<SelectContent['portalProps']>
        popoverContentProps?: ReturnType<SelectContent['popoverContentProps']>
        listProps?: ReturnType<SelectContent['listProps']>
      }
  >()
  readonly resolvedInputProps = computed(() => ({
    ...this.triggerProps()?.inputProps,
    ...this.inputProps(),
  }))
  readonly cn = cn
  readonly options = input.required<readonly SelectItem<TItem>[]>()
  readonly fieldNames = input<SelectFieldNames<TItem>>({
    value: 'value',
    label: 'label',
  } as SelectFieldNames<TItem>)
  readonly value = input<SelectionValue | SelectionValue[]>()
  readonly defaultValue = input<SelectionValue | SelectionValue[]>()
  readonly multiple = input(false, { transform: booleanAttribute })
  readonly searchable = input(false, { transform: booleanAttribute })
  readonly clearable = input(false, { transform: booleanAttribute })
  readonly disabled = input(false, { transform: booleanAttribute })
  readonly loading = input(false, { transform: booleanAttribute })
  readonly placeholder = input('请选择')
  readonly emptyText = input('No options')
  readonly maxCount = input<number>()
  readonly maxTagCount = input<number>()
  readonly virtual = input<SelectVirtualOptions>()
  readonly filterOption = input<SelectFilterOption>()
  readonly ariaInvalid = input<boolean | 'true' | 'false' | 'grammar' | 'spelling'>(undefined, {
    alias: 'aria-invalid',
  })
  readonly dataWarning = input<string>(undefined, { alias: 'data-warning' })
  readonly inputProps = input<SelectInputProps>({})
  readonly popover = input(true, { transform: booleanAttribute })
  readonly popoverProps = input<SelectPopoverProps>({})
  readonly getPopupContainer = input<PopoverOptions['getPopupContainer']>()
  readonly onChange = output<{
    value: SelectionValue | SelectionValue[] | undefined
    meta: SelectChangeMeta
  }>()
  protected handleCvaChange(event: {
    value: SelectionValue | SelectionValue[] | undefined
    meta: SelectChangeMeta
  }) {
    this.emitFormValue(event.value)
    this.onChange.emit(event)
    this.markFormTouched()
  }
  readonly search = output<string>()
  readonly openChange = output<boolean>()
  readonly prefix = contentChild<TemplateRef<void>>('prefix')
  readonly suffix = contentChild<TemplateRef<void>>('suffix')
  readonly clear = contentChild<TemplateRef<void>>('clear')
  readonly footer = contentChild<TemplateRef<void>>('footer')
  readonly popupRender =
    contentChild<TemplateRef<{ menu: TemplateRef<unknown>; close: () => void }>>('popupRender')
  readonly tag = contentChild<TemplateRef<{ $implicit: SelectOption; remove: () => void }>>('tag')
  readonly option = contentChild<
    TemplateRef<{
      $implicit: SelectOption
      state: { selected: boolean; active: boolean; disabled: boolean }
    }>
  >('option')
  protected readonly resolvedPopoverProps = computed(() => ({
    ...this.popoverProps(),
    getPopupContainer: this.getPopupContainer(),
  }))
  protected readonly normalizedOptions = computed(() =>
    normalizeSelectOptions(this.options(), this.fieldNames()),
  )
  protected handleOpenChange(open: boolean) {
    this.popoverProps().onOpenChange?.(open)
    this.openChange.emit(open)
  }
}

export type { SelectFieldNames, SelectFilterOption, SelectOption, SelectVirtualOptions }
