import type {
  ListboxBulkController,
  ListboxBulkSnapshot,
  ListboxNavSnapshot,
  ListboxNavController,
  ListboxOrientation,
} from '@fex-design/core/selection/listbox-types'
import type { SelectionSnapshot, SelectionValue } from '@fex-design/core/selection/types'
import { createContext, use } from 'react'

/**
 * listbox 的部件间上下文。
 *
 * 与 Vue/Solid/Svelte/Angular 保持同一语义：orientation、root 的 disabled、
 * 快照读取、选中动作，以及数据驱动列表注册的键盘导航与勾选全选子控制器。
 * 选中状态一律从 getSnapshot() 读，部件不缓存状态。
 */
export interface ListboxContextValue {
  orientation: ListboxOrientation
  disabled: boolean
  /** 是否可选中；false 时为纯展示列表（role=list），选中与键盘交互关闭。 */
  selectable: boolean
  /** 勾选模式：indicator 呈现 checkbox，隐含多选。 */
  checkable: boolean
  getSnapshot: () => SelectionSnapshot
  selectItem: (value: SelectionValue) => void
  /** 键盘导航：数据驱动列表用 setNavItems 注册全量项并开启 aria-activedescendant。 */
  nav: ListboxNavController
  getNavSnapshot: () => ListboxNavSnapshot
  /** 勾选全选态：checkable 时供内置全选行消费。 */
  bulk: ListboxBulkController
  getBulkSnapshot: () => ListboxBulkSnapshot
  /** 稳定 id 前缀，供 root 的 aria-activedescendant 指向 active option。 */
  listId: string
}

export const ListboxContext = createContext<ListboxContextValue | null>(null)

export function useListboxContext(component: string) {
  const context = use(ListboxContext)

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

export const ListboxItemContext = createContext<ListboxItemContextValue | null>(null)

export function useListItemContext(component: string) {
  const context = use(ListboxItemContext)

  if (!context) {
    throw new Error(`${component} must be used inside ListboxItem.`)
  }

  return context
}
