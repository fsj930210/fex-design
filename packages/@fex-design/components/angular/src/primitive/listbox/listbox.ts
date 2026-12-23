import {
  listboxItemClassName,
  listboxRootClassName,
  type ListboxRootStyleProps,
} from '@fex-design/components-styles/listbox'
import {
  createListboxController,
  type ListboxController,
} from '@fex-design/core/selection/create-listbox-controller'
import type {
  ListboxBulkSnapshot,
  ListboxChangeMeta,
  ListboxNavSnapshot,
  ListboxOrientation,
} from '@fex-design/core/selection/listbox-types'
import type { SelectionValue } from '@fex-design/core/selection/types'
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  EventEmitter,
  HostListener,
  inject,
  input,
  Output,
  type OnInit,
  type Signal,
} from '@angular/core'
import { createCoreStoreSignal } from '@fex-design/angular/signals/core-store-signal'
import { createHostClassName } from '@fex-design/angular/signals/host-class'

export type {
  ListboxChangeMeta,
  ListboxCheckState,
  ListboxOrientation,
  ListboxNavSnapshot,
  ListboxNavItem,
  ListboxVirtualOptions,
} from '@fex-design/core/selection/listbox-types'

let nextListboxId = 0

@Component({
  selector: 'div[listboxRoot]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.role]': 'resolvedInteractive() ? "listbox" : "list"',
    '[class]': 'hostClassName()',
    '[attr.id]': 'resolvedId()',
    '[attr.tabindex]': 'resolvedInteractive() ? (navSnapshot().enabled ? 0 : null) : null',
    '[attr.aria-activedescendant]': 'activeDescendant',
    'data-slot': 'listbox',
    '[attr.data-checkable]': 'checkable() ? "true" : null',
    '[attr.aria-multiselectable]': 'resolvedInteractive() && snapshot().multiple ? true : null',
    '[attr.aria-orientation]': 'resolvedInteractive() ? orientation() : null',
    '[attr.data-orientation]': 'orientation()',
  },
  template: '<ng-content />',
})
export class ListboxRoot implements OnInit {
  value = input<SelectionValue | readonly SelectionValue[] | undefined>(undefined)
  defaultValue = input<SelectionValue | readonly SelectionValue[] | undefined>(undefined)
  multiple = input(false, { transform: booleanAttribute })
  /** 是否可选中（"选中"交互：点击/键盘选中）；与 checkable 相互独立、互不隐含。默认 false。 */
  selectable = input<boolean | undefined>(undefined, { transform: booleanAttribute })
  /** 勾选模式（"勾选"交互：checkbox 切换、隐含多选、内置全选行）；独立于 selectable，无需同时传 selectable。默认 false。 */
  checkable = input(false, { transform: booleanAttribute })
  disabled = input(false, { transform: booleanAttribute })
  orientation = input<ListboxOrientation>('vertical')
  variant = input<ListboxRootStyleProps['variant']>(undefined)
  readonly class = input<string>()
  readonly id = input<string | undefined>(undefined)

  @Output() change = new EventEmitter<
    [SelectionValue | SelectionValue[] | undefined, ListboxChangeMeta]
  >()

  private readonly destroyRef = inject(DestroyRef)
  controller!: ListboxController
  snapshot!: Signal<ReturnType<ListboxController['getSnapshot']>>
  navSnapshot!: Signal<ListboxNavSnapshot>
  bulkSnapshot!: Signal<ListboxBulkSnapshot>
  readonly listId = `listbox-${nextListboxId++}`
  /** selectable 是否开启（选中交互开关，与 checkable 相互独立、互不隐含）。 */
  readonly resolvedSelectable = computed(() => this.selectable() === true)
  /** check 与 select 任一开启列表即进入可交互形态（role=listbox、键盘导航）。 */
  readonly resolvedInteractive = computed(
    () => this.resolvedSelectable() || this.checkable(),
  )
  protected readonly hostClassName = createHostClassName(
    () => listboxRootClassName({ variant: this.variant() }),
    () => this.class(),
  )

  ngOnInit() {
    const value = this.value
    const defaultValue = this.defaultValue
    const multiple = this.multiple
    const selectable = this.selectable
    const checkable = this.checkable
    const disabled = this.disabled
    const change = this.change

    const controller = createListboxController({
      get value() {
        return value()
      },
      get defaultValue() {
        return defaultValue()
      },
      get multiple() {
        return multiple()
      },
      get selectable() {
        return selectable()
      },
      get checkable() {
        return checkable()
      },
      get disabled() {
        return disabled()
      },
      onChange(nextValue, meta) {
        change.emit([nextValue, meta])
      },
    })
    this.controller = controller
    const store = createCoreStoreSignal(controller, this.destroyRef)
    this.snapshot = computed(() => {
      store()
      return controller.getSnapshot()
    })
    const navStore = createCoreStoreSignal(controller.nav, this.destroyRef)
    this.navSnapshot = computed(() => {
      navStore()
      return controller.nav.getSnapshot()
    })
    const bulkStore = createCoreStoreSignal(controller.bulk, this.destroyRef)
    this.bulkSnapshot = computed(() => {
      bulkStore()
      return controller.bulk.getSnapshot()
    })
  }

  get activeDescendant() {
    const nav = this.navSnapshot()
    return this.resolvedInteractive() && nav.enabled && nav.activeValue !== undefined
      ? `${this.resolvedId()}-${nav.activeValue}`
      : null
  }

  readonly resolvedId = computed(() => this.id() ?? this.listId)

  selectItem(value: SelectionValue) {
    this.controller.selectItem(value)
  }

  toggleAll() {
    this.controller.bulk.toggleAll()
  }

  @HostListener('keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented || !this.navSnapshot().enabled) return
    if (
      this.checkable() &&
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === 'a'
    ) {
      event.preventDefault()
      this.controller.bulk.toggleAll()
      return
    }
    const horizontal = this.orientation() === 'horizontal'
    switch (event.key) {
      case 'ArrowDown':
        if (horizontal) return
        event.preventDefault()
        this.controller.nav.moveActive(1)
        break
      case 'ArrowUp':
        if (horizontal) return
        event.preventDefault()
        this.controller.nav.moveActive(-1)
        break
      case 'ArrowRight':
        if (!horizontal) return
        event.preventDefault()
        this.controller.nav.moveActive(1)
        break
      case 'ArrowLeft':
        if (!horizontal) return
        event.preventDefault()
        this.controller.nav.moveActive(-1)
        break
      case 'Home':
        event.preventDefault()
        this.controller.nav.moveActiveTo('first')
        break
      case 'End':
        event.preventDefault()
        this.controller.nav.moveActiveTo('last')
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        this.controller.nav.selectActive()
        break
    }
  }
}

@Component({
  selector: 'div[listboxItem]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.role]': 'root.resolvedInteractive() ? "option" : "listitem"',
    '[class]': 'hostClassName()',
    'data-slot': 'listbox-item',
    '[attr.id]': 'itemId()',
    '[attr.tabindex]': 'navEnabled() ? -1 : (root.resolvedInteractive() && !disabledState() ? 0 : null)',
    '[attr.aria-selected]': 'root.resolvedInteractive() ? selected() : null',
    '[attr.aria-disabled]': 'root.resolvedInteractive() && disabledState() ? "true" : null',
    '[attr.aria-posinset]': 'interactive() ? posinset() : null',
    '[attr.aria-setsize]': 'interactive() ? setsize() : null',
    '[attr.data-checkable]': 'root.checkable() ? "true" : null',
    '[attr.data-selected]': "selected() ? 'true' : 'false'",
    '[attr.data-disabled]': 'disabledState() ? "true" : null',
    '[attr.data-active]': 'active() ? "true" : null',
  },
  template: '<ng-content />',
})
export class ListboxItem {
  readonly root = inject(ListboxRoot)

  value = input.required<SelectionValue>()
  disabled = input(false, { transform: booleanAttribute })
  posinset = input<number | undefined>(undefined)
  setsize = input<number | undefined>(undefined)
  readonly class = input<string>()
  readonly itemIdInput = input<string | undefined>(undefined, { alias: 'id' })

  @Output() select = new EventEmitter<SelectionValue>()

  readonly hostClassName = createHostClassName(
    () => listboxItemClassName(),
    () => this.class(),
  )
  readonly navEnabled = computed(() => this.root.navSnapshot().enabled)
  readonly interactive = computed(
    () => this.root.resolvedInteractive() && this.navEnabled(),
  )
  readonly active = computed(
    () => this.interactive() && this.root.navSnapshot().activeValue === this.value(),
  )
  readonly itemId = computed(
    () => this.navEnabled() ? `${this.root.resolvedId()}-${this.value()}` : this.itemIdInput(),
  )
  readonly selected = computed(() => this.root.snapshot().values.includes(this.value()))
  readonly disabledState = computed(() => this.disabled() || this.root.disabled())

  @HostListener('click', ['$event'])
  handleClick(event: Event) {
    if (!this.root.resolvedInteractive()) return
    if (event.defaultPrevented || this.disabledState()) return
    this.triggerSelect()
  }

  @HostListener('pointermove')
  handlePointerMove() {
    if (!this.root.resolvedInteractive()) return
    if (this.navEnabled() && !this.disabledState()) {
      this.root.controller.nav.setActiveValue(this.value(), 'pointer')
    }
  }

  @HostListener('pointerleave')
  handlePointerLeave() {
    if (!this.root.resolvedInteractive()) return
    // 指针离开条目时清除导航高亮，否则 data-active 灰底会一直粘在最后悬停的条目上。
    if (this.navEnabled() && !this.disabledState()) {
      this.root.controller.nav.setActiveValue(undefined, 'pointer')
    }
  }

  @HostListener('keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    if (!this.root.resolvedInteractive()) return
    if (event.defaultPrevented || this.disabledState()) return
    if (this.navEnabled()) return
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    this.triggerSelect()
  }

  private triggerSelect() {
    if (this.navEnabled()) this.root.controller.nav.setActiveValue(this.value(), 'pointer')
    this.root.selectItem(this.value())
    this.select.emit(this.value())
  }
}
