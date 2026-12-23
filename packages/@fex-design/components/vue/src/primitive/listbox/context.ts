import type {
  ListboxBulkController,
  ListboxBulkSnapshot,
  ListboxNavController,
  ListboxNavSnapshot,
  ListboxOrientation,
} from '@fex-design/core/selection/listbox-types'
import type { SelectionSnapshot, SelectionValue } from '@fex-design/core/selection/types'
import { inject, provide, type InjectionKey } from 'vue'

/**
 * listbox 的部件间上下文。
 *
 * 与 React/Solid/Svelte/Angular 保持同一语义：orientation、root 的 disabled、
 * 快照读取、选中动作，以及数据驱动列表注册的键盘导航与勾选全选子控制器。
 */
export interface ListboxContextValue {
  orientation: ListboxOrientation
  disabled: boolean
  /** 是否可选中；false 时为纯展示列表（role=list），选中与键盘交互关闭。 */
  readonly selectable: boolean
  /** 勾选模式：indicator 呈现 checkbox，隐含多选。 */
  readonly checkable: boolean
  getSnapshot: () => SelectionSnapshot
  selectItem: (value: SelectionValue) => void
  nav: ListboxNavController
  getNavSnapshot: () => ListboxNavSnapshot
  /** 勾选全选态：checkable 时供内置全选行消费。 */
  bulk: ListboxBulkController
  getBulkSnapshot: () => ListboxBulkSnapshot
  listId: string
}

export const listboxContextKey: InjectionKey<ListboxContextValue> = Symbol('listbox-context')

export function useListboxContext(component: string) {
  const context = inject(listboxContextKey)

  if (!context) {
    throw new Error(`${component} must be used inside ListboxRoot.`)
  }

  return context
}

/** 单个条目的上下文：由 ListboxItem 提供，Indicator/内部部件用它拿到所属条目状态。 */
export interface ListboxItemContextValue {
  value: SelectionValue
  disabled: boolean
  selected: boolean
}

export const listboxItemContextKey: InjectionKey<ListboxItemContextValue> = Symbol(
  'listbox-item-context',
)

export function useListItemContext(component: string) {
  const context = inject(listboxItemContextKey)

  if (!context) {
    throw new Error(`${component} must be used inside ListboxItem.`)
  }

  return context
}

export function provideListItemContext(value: ListboxItemContextValue) {
  provide(listboxItemContextKey, value)
}
