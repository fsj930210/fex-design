import type { SelectionValue } from './types'

/**
 * listbox 五框架共享的契约类型。
 *
 * 设计约束：
 * 1. root 只管"选中值"，不接收 items、fieldNames 这类数据描述；选项由 ListboxItem 自己声明
 *    `value` / `disabled`，primitive 不为反查数据再造一套字段映射 API。
 * 2. 选中状态只由 core selection 控制器持有，框架适配层只负责把本框架的响应式接上去。
 * 3. props 语义只在这里定义一次，五框架共用同一套名称与默认值。
 */
export type ListboxOrientation = 'vertical' | 'horizontal'

/** 勾选全选状态：基于数据驱动列表注册的可选项与当前选中值计算。 */
export type ListboxCheckState = 'all' | 'some' | 'none'

/** 全选/勾选模式状态，独立于 selection 快照，由 bulk 子控制器持有。 */
export interface ListboxBulkSnapshot {
  checkable: boolean
  selectable: boolean
  /** all：全部可选项已选中；some：部分选中；none：无选中。 */
  checkState: ListboxCheckState
  /** 没有可勾选项（items 未注册或全部禁用）时为 true，内置全选行应禁用。 */
  disabled: boolean
}

/**
 * 勾选全选子控制器。toggleAll 只在 checkable 时生效（勾选是 check 自己的能力，不要求 selectable）；
 * 全量可选项由数据驱动的 ListboxList 注册（同 nav），声明式手拼场景不可用。
 */
export interface ListboxBulkController {
  getSnapshot: () => ListboxBulkSnapshot
  subscribe: (listener: () => void) => () => void
  toggleAll: () => void
}

/** 虚拟滚动配置：与 Select 的 virtual 契约同构。 */
export interface ListboxVirtualOptions {
  itemHeight: number
  overscan?: number | undefined
}

/** 参与键盘导航的条目：由数据驱动的 ListboxList 提供全量快照。 */
export interface ListboxNavItem {
  value: SelectionValue
  disabled: boolean
}

/** 列表的 active 状态，独立于 selection，供 aria-activedescendant 使用。 */
export interface ListboxNavSnapshot {
  activeValue: SelectionValue | undefined
  /** active 的来源：键盘移动时虚拟列表才需要滚动跟随。 */
  interaction: 'keyboard' | 'pointer' | null
  /** 是否由数据驱动的 ListboxList 接管键盘导航；声明式手拼时为 false。 */
  enabled: boolean
}

/**
 * 键盘导航子控制器，形状与 core store 一致，
 * 各框架可直接交给 useCoreStore / createCoreStoreSignal 等适配层。
 */
export interface ListboxNavController {
  getSnapshot: () => ListboxNavSnapshot
  subscribe: (listener: () => void) => () => void
  setNavItems: (items: readonly ListboxNavItem[]) => void
  setActiveValue: (value: SelectionValue | undefined, interaction?: 'keyboard' | 'pointer') => void
  moveActive: (direction: 1 | -1) => void
  moveActiveTo: (position: 'first' | 'last') => void
  selectActive: () => boolean
}

/**
 * change 元数据。
 *
 * 不包含 selectedItem / selectedItems：root 不持有 items，无法也不应该反查数据项，
 * 需要原始数据时调用方自己按 value 取。
 */
export interface ListboxChangeMeta {
  selectedValues: SelectionValue[]
  previousSelectedValues: SelectionValue[]
  changedValues: SelectionValue[]
}

export interface ListboxControllerOptions {
  value?: SelectionValue | readonly SelectionValue[] | undefined
  defaultValue?: SelectionValue | readonly SelectionValue[] | undefined
  multiple?: boolean | undefined
  /** 是否可选中（"选中"交互：点击/键盘选中）；与 checkable 相互独立、互不隐含。默认 false，与 checkable 均未开启时为纯展示列表。 */
  selectable?: boolean | undefined
  /** 勾选模式（"勾选"交互：checkbox 切换、隐含多选、内置全选行）；与 selectable 相互独立，无需同时传 selectable。默认 false。 */
  checkable?: boolean | undefined
  disabled?: boolean | undefined
  onChange?:
    | ((
        value: SelectionValue | SelectionValue[] | undefined,
        meta: ListboxChangeMeta,
      ) => void)
    | undefined
}
