import {
  listboxGroupClassName,
  listboxGroupLabelClassName,
  listboxItemIndicatorClassName,
  listboxItemLabelClassName,
} from '@fex-design/components-styles/listbox'
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core'
import { cn } from '@fex-design/utils'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { CheckIcon } from '@fex-design/angular/icons/check'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxRoot,
} from '@fex-design/angular/primitive/checkbox'
import { ListboxItem, ListboxRoot } from './listbox'
import type { SelectionValue } from '@fex-design/core/selection/types'

@Component({
  selector: 'div[listboxGroup]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'group',
    '[class]': 'hostClassName()',
    'data-slot': 'listbox-group',
    '[attr.data-orientation]': 'root.orientation()',
  },
  template: '<ng-content />',
})
export class ListboxGroup {
  readonly root = inject(ListboxRoot)
  readonly class = input<string>()
  protected readonly hostClassName = createHostClassName(
    () => listboxGroupClassName,
    () => this.class(),
  )
}

@Component({
  selector: 'div[listboxGroupLabel]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClassName()',
    'data-slot': 'listbox-group-label',
  },
  template: '<ng-content />',
})
export class ListboxGroupLabel {
  readonly root = inject(ListboxRoot)
  readonly class = input<string>()
  protected readonly hostClassName = createHostClassName(
    () => listboxGroupLabelClassName,
    () => this.class(),
  )
}

@Component({
  selector: 'span[listboxItemLabel]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClassName()',
    'data-slot': 'listbox-item-label',
  },
  template: '<ng-content />',
})
export class ListboxItemLabel {
  readonly root = inject(ListboxRoot)
  readonly class = input<string>()
  protected readonly hostClassName = createHostClassName(
    () => listboxItemLabelClassName,
    () => this.class(),
  )
}

@Component({
  selector: 'span[listboxItemIndicator]',
  standalone: true,
  imports: [CheckIcon, CheckboxRoot, CheckboxControl, CheckboxIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-hidden]': 'root.checkable() && hasItemContext() ? null : true',
    '[class]': 'hostClassName()',
    'data-slot': 'listbox-item-indicator',
  },
  template: `
    @if (root.checkable() && hasItemContext()) {
      <div
        checkboxRoot
        [disabled]="resolvedDisabled()"
        (click)="$event.stopPropagation()"
      >
        <input
          checkboxControl
          type="checkbox"
          [tabindex]="-1"
          [checked]="resolvedSelected()"
          (change)="toggleItem()"
        />
        <span checkboxIndicator></span>
      </div>
    } @else {
      <ng-content><svg checkIcon></svg></ng-content>
    }
  `,
})
export class ListboxItemIndicator {
  readonly root = inject(ListboxRoot)
  readonly item = inject(ListboxItem, { optional: true })
  readonly class = input<string>()
  /**
   * 嵌入视图（如 UI 行模板）的元素注入器沿模板声明位置解析，拿不到 listboxItem 上下文，
   * 因此提供显式输入兜底：声明处离根较远时由调用方传入 value/selected/disabled。
   */
  readonly itemValue = input<SelectionValue | undefined>(undefined)
  readonly selected = input<boolean | undefined>(undefined)
  readonly indicatorDisabled = input<boolean | undefined>(undefined)

  /** 有 ListboxItem 上下文或调用方传入了 itemValue 时即可渲染勾选交互。 */
  protected readonly hasItemContext = computed(
    () => this.item !== null || this.itemValue() !== undefined,
  )
  protected readonly resolvedValue = computed(
    () => this.item?.value() ?? this.itemValue()!,
  )
  protected readonly resolvedSelected = computed(
    () => this.item?.selected() ?? (this.selected() ?? false),
  )
  protected readonly resolvedDisabled = computed(
    () => this.item?.disabledState() ?? (this.indicatorDisabled() ?? false),
  )
  protected readonly hostClassName = createHostClassName(() =>
    this.root.checkable()
      ? cn('shrink-0', this.class())
      : cn(listboxItemIndicatorClassName, this.class()),
  )

  toggleItem() {
    const value = this.resolvedValue()
    if (value !== undefined) this.root.selectItem(value)
  }
}
