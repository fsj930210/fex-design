import { createStore } from '../store/create-store'
import { createSelectionController } from './create-selection-controller'
import type {
  ListboxBulkController,
  ListboxBulkSnapshot,
  ListboxChangeMeta,
  ListboxControllerOptions,
  ListboxNavController,
  ListboxNavItem,
  ListboxNavSnapshot,
} from './listbox-types'
import type { SelectionSnapshot, SelectionValue } from './types'

/**
 * listbox 的共享控制器。
 *
 * 五框架只允许在这里之前/之后做"接线"，不允许各自再实现"单选替换 / 多选切换"、
 * change 参数形态和禁用守卫，否则不同框架会再次出现行为漂移。
 *
 * 这里刻意不做 items 解析：选中值由 ListboxItem 自己提供，root 不需要知道数据源。
 * 键盘导航.activeValue 单独放在 nav 子控制器：它只在数据驱动的 ListboxList 中启用，
 * 全量导航项由该列表注册进来，声明式手拼场景不注册，行为保持原样。
 * 勾选全选态同理放在 bulk 子控制器，可选项也来自 ListboxList 的注册。
 */
export interface ListboxController {
  getSnapshot: () => SelectionSnapshot
  subscribe: (listener: () => void) => () => void
  selectItem: (value: SelectionValue) => void
  nav: ListboxNavController
  bulk: ListboxBulkController
}

function copySelectionValue(value: SelectionValue | readonly SelectionValue[] | undefined) {
  if (value === undefined) {
    return undefined
  }

  return Array.isArray(value) ? [...value] : (value as SelectionValue)
}

export function createListboxController(
  options: ListboxControllerOptions = {},
): ListboxController {
  const checkable = options.checkable === true
  // check 与 select 相互独立：selectable 开启"选中"交互，checkable 开启"勾选"交互，
  // 谁也不隐含谁；两者都未开启时是纯展示列表。勾选切换同样经由 selectItem 通道。
  const selectable = options.selectable === true
  const interactive = () => selectable || checkable
  const effectiveMultiple = () => options.multiple === true || checkable

  const selection = createSelectionController({
    get value() {
      return copySelectionValue(options.value)
    },
    get defaultValue() {
      return copySelectionValue(options.defaultValue)
    },
    get multiple() {
      return effectiveMultiple()
    },
    onChange(values, meta) {
      const changeMeta: ListboxChangeMeta = {
        selectedValues: values,
        previousSelectedValues: meta.previousValues,
        changedValues: meta.changedValues,
      }

      options.onChange?.(effectiveMultiple() ? values : values[0], changeMeta)
    },
  })

  const selectItem = (value: SelectionValue) => {
    if (!interactive() || options.disabled === true) {
      return
    }

    if (selection.getSnapshot().multiple) {
      selection.toggle(value)
      return
    }

    selection.replace(value)
  }

  const initialNav: ListboxNavSnapshot = {
    activeValue: undefined,
    interaction: null,
    enabled: false,
  }
  const navStore = createStore<ListboxNavSnapshot>(initialNav)
  let navItems: readonly ListboxNavItem[] = []

  const enabledNavItems = () => navItems.filter((item) => !item.disabled)

  function reconcileActive(items: readonly ListboxNavItem[]) {
    const active = navStore.getSnapshot().activeValue
    if (active === undefined) return active
    return items.some((item) => item.value === active) ? active : undefined
  }

  const nav: ListboxNavController = {
    getSnapshot: navStore.getSnapshot,
    subscribe: navStore.subscribe,
    setNavItems(items) {
      navItems = [...items]
      const nextActive = reconcileActive(navItems)
      navStore.updateSnapshot((current) => {
        const activeValue = nextActive
        if (current.enabled && current.activeValue === activeValue) return current
        return { activeValue, interaction: current.interaction, enabled: true }
      })
      refreshBulk()
    },
    setActiveValue(value, interaction = 'pointer') {
      if (!interactive() || options.disabled === true) return
      if (value !== undefined) {
        const item = navItems.find((entry) => entry.value === value)
        if (!item || item.disabled) return
      }
      navStore.updateSnapshot((current) => {
        if (current.activeValue === value && current.interaction === interaction) return current
        return { activeValue: value, interaction, enabled: current.enabled }
      })
    },
    moveActive(direction) {
      if (!interactive()) return
      const items = enabledNavItems()
      if (!items.length) return
      const currentIndex = items.findIndex(
        (item) => item.value === navStore.getSnapshot().activeValue,
      )
      const rawIndex =
        currentIndex < 0 ? (direction === 1 ? 0 : items.length - 1) : currentIndex + direction
      const nextIndex = Math.min(items.length - 1, Math.max(0, rawIndex))
      nav.setActiveValue(items[nextIndex]?.value, 'keyboard')
    },
    moveActiveTo(position) {
      if (!interactive()) return
      const items = enabledNavItems()
      if (!items.length) return
      const value = position === 'first' ? items[0]?.value : items.at(-1)?.value
      nav.setActiveValue(value, 'keyboard')
    },
    selectActive() {
      if (!interactive()) return false
      const value = navStore.getSnapshot().activeValue
      if (value === undefined) return false
      const item = navItems.find((entry) => entry.value === value)
      if (!item || item.disabled) return false
      selectItem(value)
      return true
    },
  }

  function computeBulk(): ListboxBulkSnapshot {
    if (!checkable) {
      return { checkable: false, selectable, checkState: 'none', disabled: true }
    }
    const items = enabledNavItems()
    const selectedSet = new Set(selection.getSnapshot().values)
    const selectedCount = items.filter((item) => selectedSet.has(item.value)).length
    return {
      checkable: true,
      selectable,
      checkState:
        items.length === 0 || selectedCount === 0
          ? 'none'
          : selectedCount === items.length
            ? 'all'
            : 'some',
      disabled: items.length === 0,
    }
  }

  const bulkStore = createStore<ListboxBulkSnapshot>(computeBulk())
  const refreshBulk = () => {
    bulkStore.updateSnapshot((current) => {
      const next = computeBulk()
      return current.checkState === next.checkState &&
        current.disabled === next.disabled &&
        current.checkable === next.checkable &&
        current.selectable === next.selectable
        ? current
        : next
    })
  }
  selection.subscribe(refreshBulk)

  const bulk: ListboxBulkController = {
    getSnapshot: bulkStore.getSnapshot,
    subscribe: bulkStore.subscribe,
    toggleAll() {
      // 全选/取消全选属于勾选（check）自己的能力，只要求 checkable，不要求 selectable。
      if (!checkable || options.disabled === true) return
      selection.toggleAll(enabledNavItems().map((item) => item.value))
    },
  }

  return {
    getSnapshot: selection.getSnapshot,
    subscribe: selection.subscribe,
    selectItem,
    nav,
    bulk,
  }
}
