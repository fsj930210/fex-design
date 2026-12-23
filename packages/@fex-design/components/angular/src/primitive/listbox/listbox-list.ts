import {
  listboxGroupClassName,
  listboxGroupLabelClassName,
  listboxSelectAllClassName,
} from '@fex-design/components-styles/listbox'
import type {
  ListboxNavItem,
  ListboxVirtualOptions,
} from '@fex-design/core/selection/listbox-types'
import {
  findListboxVirtualActiveIndex,
  getListboxVirtualEntries,
} from '@fex-design/core/selection/listbox-virtual-entries'
import type {
  NormalizedListboxGroup,
  NormalizedListboxOption,
} from '@fex-design/core/selection/normalize-options'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { injectVirtualizer } from '@tanstack/angular-virtual'
import { NgTemplateOutlet } from '@angular/common'
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  TemplateRef,
  viewChildren,
} from '@angular/core'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxRoot,
} from '@fex-design/angular/primitive/checkbox'
import { ListboxItem, ListboxRoot } from './listbox'

export interface ListboxRowContext<TItem> {
  $implicit: NormalizedListboxOption<TItem>
  option: NormalizedListboxOption<TItem>
  posinset: number
  setsize: number
}

@Component({
  selector: 'div[listboxList]',
  standalone: true,
  imports: [NgTemplateOutlet, ListboxItem, CheckboxRoot, CheckboxControl, CheckboxIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'listbox-list',
    '[class]': 'hostClass()',
    '[style]': 'style()',
  },
  templateUrl: './listbox-list.html',
})
export class ListboxList<TItem extends object = object> {
  readonly groups = input.required<readonly NormalizedListboxGroup<TItem>[]>()
  readonly virtual = input<ListboxVirtualOptions | undefined>(undefined)
  readonly rowTemplate = input.required<TemplateRef<ListboxRowContext<TItem>>>()
  /** checkable 时是否渲染内置全选行；默认 true。 */
  readonly showSelectAll = input(true, { transform: booleanAttribute })
  readonly class = input<string>()
  readonly style = input<string>()
  readonly itemClass = input<string>()
  readonly itemStyle = input<string>()
  readonly groupClass = input<string>()
  readonly groupStyle = input<string>()
  readonly groupLabelClass = input<string>()
  protected readonly selectAllClass = listboxSelectAllClassName

  readonly root = inject(ListboxRoot)
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef)
  readonly itemElements = viewChildren<ElementRef<HTMLDivElement>>('itemElement')
  protected readonly hostClass = computed(() =>
    [
      // 数据驱动列表自身承接条目布局（与 Primitive 直接子元素走 root flex 布局对齐）
      'flex min-w-0 flex-col gap-2',
      this.root.orientation() === 'horizontal' ? 'flex-1 flex-row flex-wrap' : '',
      this.virtual() ? 'max-h-72 overflow-auto' : '',
      this.class(),
    ]
      .filter(Boolean)
      .join(' '),
  )

  readonly entries = computed(() => getListboxVirtualEntries(this.groups()))
  readonly optionCount = computed(
    () => this.entries().reduce((count, entry) => count + (entry.kind === 'option' ? 1 : 0), 0),
  )

  readonly virtualizer = injectVirtualizer<HTMLElement, HTMLDivElement>(() => ({
    scrollElement: this.host.nativeElement,
    count: this.entries().length,
    getItemKey: (index) => this.entries()[index]?.key ?? index,
    estimateSize: () => this.virtual()?.itemHeight ?? 32,
    overscan: this.virtual()?.overscan ?? 4,
    enabled: Boolean(this.virtual()),
  }))

  constructor() {
    effect(() => {
      const items: ListboxNavItem[] = this.entries().flatMap((entry) =>
        entry.kind === 'option'
          ? [{ value: entry.option.value, disabled: entry.option.disabled }]
          : [],
      )
      this.root.controller.nav.setNavItems(items)
    })
    effect(() => {
      const nav = this.root.navSnapshot()
      if (!this.virtual() || nav.interaction !== 'keyboard') return
      const index = findListboxVirtualActiveIndex(this.entries(), nav.activeValue)
      if (index < 0) return
      // Keep the keyboard-active option inside the rendered window; `auto` scrolls only when needed.
      this.virtualizer.scrollToIndex(index, { align: 'auto' })
    })
    effect(() => {
      const elements = this.itemElements()
      queueMicrotask(() =>
        elements.forEach((element) => this.virtualizer.measureElement(element.nativeElement)),
      )
    })
  }

  groupLabelAt(index: number): unknown {
    const entry = this.entries()[index]
    return entry?.kind === 'group' ? entry.label : ''
  }

  isGroupAt(index: number): boolean {
    return this.entries()[index]?.kind === 'group'
  }

  optionAt(index: number): NormalizedListboxOption<TItem> | undefined {
    const entry = this.entries()[index]
    return entry?.kind === 'option' ? entry.option : undefined
  }

  posinsetAt(index: number): number {
    const entry = this.entries()[index]
    return entry?.kind === 'option' ? entry.index + 1 : 1
  }

  posinsetOf(value: SelectionValue): number {
    const entry = this.entries().find((item) => item.kind === 'option' && item.option.value === value)
    return entry?.kind === 'option' ? entry.index + 1 : 1
  }

  protected readonly groupLabelClassName = listboxGroupLabelClassName
  protected readonly groupClassName = listboxGroupClassName
}
