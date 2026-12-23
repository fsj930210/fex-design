import { NgTemplateOutlet } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  type TemplateRef,
} from '@angular/core'
import {
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxRoot,
} from '@fex-design/angular/primitive/listbox'
import { CheckIcon } from '@fex-design/angular/icons/check'
import type { SelectionValue } from '@fex-design/core/selection/types'
import type {
  ListboxClassNames,
  ListboxOption,
  ListboxStyles,
  ListboxTemplateContext,
} from './types'

/**
 * 条目视图：在 ListboxRoot 上下文内注入根控制器读取选中态，
 * 只做 Primitive 部件映射，不持有第二套状态。
 *
 * 宿主用 div + display: contents —— Angular 不允许 ng-container 作为组件宿主，
 * 而 display: contents 让宿主不产生额外布局盒，DOM 结构与 Primitive 完全一致。
 */
@Component({
  selector: 'div[listboxOptionView]',
  standalone: true,
  imports: [NgTemplateOutlet, ListboxItem, ListboxItemLabel, ListboxItemIndicator, CheckIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.display]': '"contents"',
  },
  templateUrl: './listbox-option-view.html',
})
export class ListboxOptionView<TItem extends object = ListboxOption> {
  readonly root = inject(ListboxRoot)

  readonly value = input.required<SelectionValue>()
  readonly label = input<unknown>()
  readonly disabled = input(false)
  readonly data = input.required<TItem>()
  readonly classNames = input<ListboxClassNames>({})
  readonly styles = input<ListboxStyles>({})
  readonly indicator = input(true)
  readonly labelTemplate = input<TemplateRef<ListboxTemplateContext<TItem>> | undefined>()
  readonly indicatorTemplate = input<TemplateRef<ListboxTemplateContext<TItem>> | undefined>()

  protected readonly context = computed<ListboxTemplateContext<TItem>>(() => ({
    $implicit: this.data(),
    item: this.data(),
    option: {
      value: this.value(),
      label: this.label(),
      disabled: this.disabled(),
      data: this.data(),
    },
    state: {
      selected: this.root.snapshot().values.includes(this.value()),
      disabled: this.disabled() || this.root.disabled(),
    },
  }))
}
