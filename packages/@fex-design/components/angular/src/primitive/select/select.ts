import { mergeStyle } from '@fex-design/angular/signals/merge-style'
import type { NativeAttributes } from '@fex-design/angular/directives/native-attributes'
import type { PopoverPortalOptions } from '@fex-design/core/popover/types'
import type { SelectValueCustomization } from './select-value'
import { NgTemplateOutlet } from '@angular/common'
import type { InputClassNames, InputStyles } from '@fex-design/core/input/types'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { handleSelectKeyDown } from '@fex-design/core/select/keyboard'
import type {
  SelectFilterOption,
  SelectOption,
  SelectVirtualOptions,
} from '@fex-design/core/select/types'
import {
  selectClearClassName,
  selectClearableIndicatorClassName,
  selectContentClassName,
  selectIndicatorClassName,
  selectInputClassName,
  selectGroupLabelClassName,
  selectOptionClassName,
  selectOptionIndicatorClassName,
  selectOptionLabelClassName,
  selectSuffixClassName,
  selectTriggerClassName,
  selectValueClassName,
  selectValueContainerClassName,
} from '@fex-design/components-styles/select'
import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  Input,
  TemplateRef,
  computed,
  forwardRef,
  inject,
  input,
} from '@angular/core'
import { cn } from '@fex-design/utils'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { ChevronDownIcon } from '../../icons/chevron-down'
import { CheckIcon } from '@fex-design/angular/icons/check'
import { CircleXIcon } from '@fex-design/angular/icons/circle-x'
import { LoadingIcon } from '@fex-design/angular/icons/loading'
import {
  PopoverContent,
  PopoverPortal,
  PopoverTrigger,
} from '@fex-design/angular/primitive/popover'

import { SelectRoot } from './select-root'
import { SelectList } from './select-list'
import { SelectValue } from './select-value'
import { NativeControlTarget } from '@fex-design/angular/directives/native-control-target'
export { SelectRoot, type SelectChangeMeta } from './select-root'
export { SelectList } from './select-list'
@Component({
  selector: '[selectTrigger]',
  standalone: true,
  imports: [
    NativeControlTarget,
    NgTemplateOutlet,
    PopoverTrigger,
    SelectValue,
    CircleXIcon,
    LoadingIcon,
    ChevronDownIcon,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Apply wrapper layout after construction so it is not captured as an inner trigger class.
  host: { '[class]': "'contents'" },
  templateUrl: './select-trigger.html',
})
export class SelectTrigger {
  readonly valueProps = input<SelectValueCustomization>()
  readonly select = inject(SelectRoot)
  @Input() placeholder = '请选择'
  @Input() maxTagCount: number | undefined
  readonly class = input<string | undefined>()
  readonly inputProps = input<{
    class?: string
    style?: string
    name?: string
    autocomplete?: string
    inputmode?: string
    'aria-label'?: string
    classNames?: InputClassNames
    styles?: InputStyles<string>
  }>({})
  @ContentChild('prefix') prefix?: TemplateRef<void>
  @ContentChild('suffix') suffix?: TemplateRef<void>
  @ContentChild('clear') clear?: TemplateRef<void>
  @ContentChild('tag') tag?: TemplateRef<{ $implicit: SelectOption; remove: () => void }>
  readonly triggerClass = createHostClassName(
    () => cn(selectTriggerClassName(), this.inputProps().classNames?.root, this.inputProps().class),
    () => this.class(),
  )
  readonly valueContainerClass = selectValueContainerClassName
  readonly valueClass = selectValueClassName
  readonly inputClass = selectInputClassName
  readonly suffixClass = selectSuffixClassName
  readonly indicatorClass = selectIndicatorClassName
  readonly clearClass = selectClearClassName
  readonly clearableIndicatorClass = selectClearableIndicatorClassName
  input(event: Event) {
    this.select.controller.setSearchValue((event.currentTarget as HTMLInputElement).value)
    this.select.controller.open()
  }
  inputPointerdown() {
    this.select.controller.open()
  }
  keydown(event: KeyboardEvent) {
    handleSelectKeyDown(this.select.controller, event, {
      openOnArrows: true,
      removeOnBackspace: true,
    })
  }
}
@Component({
  selector: '[selectContent]',
  standalone: true,
  imports: [NgTemplateOutlet, PopoverPortal, PopoverContent, forwardRef(() => SelectList)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './select-content.html',
})
export class SelectContent {
  readonly portalProps = input<Pick<PopoverPortalOptions, 'container'>>()
  readonly popoverContentProps = input<Pick<NativeAttributes, 'class' | 'style'>>()
  readonly listProps = input<
    Pick<NativeAttributes, 'class' | 'style'> & {
      emptyText?: string | undefined
      loadingText?: string | undefined
    }
  >()
  readonly popupStyle = computed(() => mergeStyle(this.style(), this.popoverContentProps()?.style))
  readonly class = input<string>()
  readonly style = input<string>()
  readonly select = inject(SelectRoot)
  @Input() popupRender: TemplateRef<{ menu: TemplateRef<unknown>; close: () => void }> | undefined
  readonly close = () => this.select.controller.close()
  readonly contentClass = createHostClassName(selectContentClassName, () =>
    cn(this.class(), this.popoverContentProps()?.class),
  )
}
@Component({
  selector: 'div[selectItem]',
  standalone: true,
  imports: [CheckIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'option',
    '[class]': 'itemClass',
    '[attr.aria-selected]': 'selected',
    '[attr.aria-disabled]': 'disabled || null',
    '[attr.data-selected]': 'selected || null',
    '[attr.data-active]': 'active || null',
    '[attr.data-disabled]': 'disabled || null',
    '(pointermove)': "select.controller.setActiveValue(item.value, 'pointer')",
    '(pointerdown)': '$event.preventDefault()',
    '(click)': 'choose()',
  },
  templateUrl: './select-item.html',
})
export class SelectItem {
  readonly select = inject(SelectRoot)
  @Input({ alias: 'selectItem', required: true }) item!: SelectOption
  readonly itemClass = selectOptionClassName
  readonly labelClass = selectOptionLabelClassName
  readonly indicatorClass = selectOptionIndicatorClassName
  get selected() {
    return this.select.selection.isSelected(this.item.value)
  }
  get active() {
    return this.select.snapshot().activeValue === this.item.value
  }
  get disabled() {
    return this.item.disabled === true || this.select.selection.isDisabled(this.item.value)
  }
  choose() {
    if (!this.disabled) this.select.controller.selectValue(this.item.value)
  }
}
@Component({
  selector: 'div[selectGroup]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'group', '[attr.aria-label]': 'label' },
  template: '<ng-content />',
})
export class SelectGroup {
  @Input() label: string | undefined
}
@Component({
  selector: 'div[selectLabel]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'labelClass' },
  template: '<ng-content />',
})
export class SelectLabel {
  readonly labelClass = selectGroupLabelClassName
}
@Component({
  selector: 'div[selectSeparator]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'separator', class: 'my-1 h-px bg-border' },
  template: '',
})
export class SelectSeparator {}
export type { SelectFilterOption, SelectOption, SelectVirtualOptions }
