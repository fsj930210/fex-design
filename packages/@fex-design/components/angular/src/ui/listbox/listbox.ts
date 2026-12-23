import { NgTemplateOutlet } from '@angular/common'
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  forwardRef,
  input,
  type TemplateRef,
} from '@angular/core'
import { cn } from '@fex-design/utils'
import { listboxRootClassName } from '@fex-design/components-styles/listbox'
import {
  normalizeListboxOptions,
  type ListboxFieldNames,
  type ListboxGroupInput,
  type NormalizedListboxOption,
} from '@fex-design/core/selection/normalize-options'
import type { ListboxVirtualOptions } from '@fex-design/core/selection/listbox-types'
import {
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxList,
  ListboxRoot,
} from '@fex-design/angular/primitive/listbox'
import { CheckIcon } from '@fex-design/angular/icons/check'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import type {
  ListboxClassNames,
  ListboxOption,
  ListboxOptionState,
  ListboxStyles,
  ListboxTemplateContext,
} from './types'

export type {
  ListboxChangeMeta,
  ListboxClassNames,
  ListboxFieldNames,
  ListboxGroupInput,
  ListboxOption,
  ListboxOptionState,
  ListboxOrientation,
  ListboxStyles,
  ListboxTemplateContext,
  SelectionValue,
} from './types'

/**
 * UI Listbox 继承 Primitive ListboxRoot，宿主即 listbox 根元素，
 * 不额外构造 DOM 层；数据归一化后映射到 Primitive 部件。
 */
@Component({
  selector: 'div[listbox]',
  standalone: true,
  imports: [NgTemplateOutlet, ListboxList, ListboxItemLabel, ListboxItemIndicator, CheckIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: ListboxRoot, useExisting: forwardRef(() => Listbox) }],
  host: {
    '[attr.role]': 'resolvedInteractive() ? "listbox" : "list"',
    'data-slot': 'listbox',
    '[class]': 'hostClassName()',
    '[style]': 'styles().root',
    '[attr.id]': 'resolvedId()',
    '[attr.tabindex]': 'resolvedInteractive() ? (navSnapshot().enabled ? 0 : null) : null',
    '[attr.aria-activedescendant]': 'activeDescendant',
    '[attr.data-checkable]': 'checkable() ? "true" : null',
    '[attr.aria-multiselectable]': 'resolvedInteractive() && snapshot().multiple ? true : null',
    '[attr.aria-orientation]': 'resolvedInteractive() ? orientation() : null',
    '[attr.data-orientation]': 'orientation()',
  },
  templateUrl: './listbox.html',
})
export class Listbox<TItem extends object = ListboxOption> extends ListboxRoot {
  readonly options = input.required<readonly (TItem | ListboxGroupInput<TItem>)[]>()
  readonly fieldNames = input<ListboxFieldNames<TItem>>({
    value: 'value',
    label: 'label',
  } as ListboxFieldNames<TItem>)
  readonly classNames = input<ListboxClassNames>({})
  readonly styles = input<ListboxStyles>({})
  readonly indicator = input(true, { transform: booleanAttribute })
  /** 虚拟滚动配置：itemHeight 为每行固定高度，overscan 为视窗外预渲染行数。 */
  readonly virtual = input<ListboxVirtualOptions | undefined>(undefined)
  /** checkable 时是否渲染内置全选行；默认 true。 */
  readonly showSelectAll = input(true, { transform: booleanAttribute })

  readonly labelTemplate = contentChild<TemplateRef<ListboxTemplateContext<TItem>>>('label')
  readonly indicatorTemplate = contentChild<TemplateRef<ListboxTemplateContext<TItem>>>('indicator')

  protected override readonly hostClassName = createHostClassName(
    () => cn(listboxRootClassName({ variant: this.variant() }), this.classNames().root),
    () => this.class(),
  )

  protected readonly groups = computed(() =>
    normalizeListboxOptions(this.options(), this.fieldNames()),
  )

  protected stateOf(option: NormalizedListboxOption<TItem>): ListboxOptionState {
    return {
      selected: this.snapshot().values.includes(option.value),
      disabled: option.disabled || this.disabled(),
    }
  }
}
