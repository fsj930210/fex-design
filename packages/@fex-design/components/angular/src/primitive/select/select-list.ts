import { NgTemplateOutlet } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  ElementRef,
  Input,
  TemplateRef,
  computed,
  effect,
  inject,
  input,
  viewChildren,
} from '@angular/core'
import { injectVirtualizer } from '@tanstack/angular-virtual'
import { groupSelectOptions } from '@fex-design/core/select/filter-options'
import { handleSelectKeyDown } from '@fex-design/core/select/keyboard'
import {
  findSelectVirtualActiveIndex,
  getSelectVirtualEntries,
} from '@fex-design/core/select/virtual-entries'
import type { SelectOption } from '@fex-design/core/select/types'
import {
  selectGroupLabelClassName,
  selectListClassName,
  selectOptionClassName,
  selectOptionIndicatorClassName,
  selectOptionLabelClassName,
} from '@fex-design/components-styles/select'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { CheckIcon } from '@fex-design/angular/icons/check'
import { SelectRoot } from './select-root'
@Component({
  selector: '[selectList]',
  standalone: true,
  imports: [NgTemplateOutlet, CheckIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'listClass()',
    role: 'listbox',
    tabindex: '0',
    '[attr.id]': 'select.listId',
    '[attr.aria-activedescendant]': 'activeDescendant()',
    '[attr.aria-multiselectable]': 'select.isMultiple || null',
    '(keydown)': 'keydown($event)',
  },
  templateUrl: './select-list.html',
})
export class SelectList {
  readonly class = input<string>()
  readonly select = inject(SelectRoot)
  @Input() emptyText = 'No options'
  @Input() loadingText = 'Loading...'
  @ContentChild('option') option?: TemplateRef<{
    $implicit: SelectOption
    state: { selected: boolean; active: boolean; disabled: boolean }
  }>
  readonly listClass = createHostClassName(`${selectListClassName} block`, () => this.class())
  readonly activeDescendant = computed(() => {
    const value = this.select.snapshot().activeValue
    return value !== undefined ? `${this.select.listId}-${value}` : null
  })
  keydown(event: KeyboardEvent) {
    handleSelectKeyDown(this.select.controller, event)
  }
  readonly optionClass = selectOptionClassName
  readonly optionLabelClass = selectOptionLabelClassName
  readonly optionIndicatorClass = selectOptionIndicatorClassName
  readonly groupLabelClass = selectGroupLabelClassName
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef)
  readonly itemElements = viewChildren<ElementRef<HTMLDivElement>>('itemElement')
  get entries() {
    return getSelectVirtualEntries(this.select.visibleOptions)
  }
  readonly virtualizer = injectVirtualizer<HTMLElement, HTMLDivElement>(() => ({
    scrollElement: this.host.nativeElement,
    count: this.entries.length,
    getItemKey: (index) => this.entries[index]?.key ?? index,
    estimateSize: () => this.select.virtual?.itemHeight ?? 32,
    overscan: this.select.virtual?.overscan ?? 4,
    enabled: Boolean(this.select.virtual),
  }))
  get groups() {
    return groupSelectOptions(this.select.visibleOptions)
  }
  private readonly optionIndex = computed(
    () => new Map(this.select.visibleOptions.map((option, index) => [option.value, index])),
  )
  constructor() {
    effect(() => {
      const snapshot = this.select.snapshot()
      if (!this.select.virtual || snapshot.interaction !== 'keyboard') return
      const index = findSelectVirtualActiveIndex(this.entries, snapshot.activeValue)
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
  isGroupAt(index: number) {
    return this.entries[index]?.kind === 'group'
  }
  groupLabelAt(index: number) {
    const entry = this.entries[index]
    return entry?.kind === 'group' ? entry.label : ''
  }
  optionAt(index: number): SelectOption | undefined {
    const entry = this.entries[index]
    return entry?.kind === 'option' ? entry.option : undefined
  }
  posinsetAt(index: number) {
    const entry = this.entries[index]
    return entry?.kind === 'option' ? entry.index + 1 : 1
  }
  posinsetOf(item: SelectOption) {
    return (this.optionIndex().get(item.value) ?? 0) + 1
  }
  selected(item: SelectOption) {
    return this.select.selection.isSelected(item.value)
  }
  disabled(item: SelectOption) {
    return item.disabled === true || this.select.selection.isDisabled(item.value)
  }
  state(item: SelectOption) {
    return {
      selected: this.selected(item),
      active: this.select.snapshot().activeValue === item.value,
      disabled: this.disabled(item),
    }
  }
  choose(item: SelectOption) {
    if (!this.disabled(item)) this.select.controller.selectValue(item.value)
  }
}
